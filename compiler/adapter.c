// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Christopher Snow
//
// The adapter between TinyCC and the browser: it takes one C file in and gives one RISC-V
// object out. TinyCC, with tinycc-xv6.patch, is linked to it as a library would be (see build.sh).
//
// What the page sees, the same as the compiler it replaces:
//   allocUint8(n)              room for n bytes in the module's memory
//   compile_program(opts, src) opts: a JSON array of strings, such as ["-c", "edit.c"];
//                              src: the text of that file. Both end with a zero byte.
//                              Returns a pointer to the object's size (4 bytes, little end
//                              first) and then the object. The size is 0 if nothing was built.
//   env.jsConsoleLogWrite(p,n) the module's only imports: what TinyCC prints, such as its
//   env.jsConsoleLogFlush()    errors, goes there one line at a time.
// An error that stops TinyCC ends the call with a WebAssembly trap, and the message is the
// last line written. Each compile needs a new instance of the module.
//
// TinyCC sees a small world of files: the one source file, which it may read, and any file it
// writes, which becomes the object. Nothing else exists. There is no clock: the time is 0.
#include <errno.h>
#include <fcntl.h>
#include <stdarg.h>
#include <stddef.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <unistd.h>

#define IMPORT(name) __attribute__((import_module("env"), import_name(#name)))
#define EXPORT(name) __attribute__((export_name(#name), visibility("default")))
IMPORT(jsConsoleLogWrite) void jsConsoleLogWrite(const char *text, size_t length);
IMPORT(jsConsoleLogFlush) void jsConsoleLogFlush(void);

int main(int argc, char **argv);            // TinyCC's own main, in tcc.c

// ---- Files ------------------------------------------------------------------------------

typedef struct FILE { int fd; } FILE;       // TinyCC only passes FILE pointers around
static FILE files[8] = {{0}, {1}, {2}, {3}, {4}, {5}, {6}, {7}};
FILE *const stdin = &files[0], *const stdout = &files[1], *const stderr = &files[2];

static const char *source_name, *source;    // the one file to read
static size_t source_length, source_at;
static unsigned char *object;                // what TinyCC writes; object[0..3] is the size
static size_t object_length, object_room, object_at;

int open(const char *path, int flags, ...) {
  if ((flags & O_ACCMODE) == O_RDONLY) {
    if (!source_name || strcmp(path, source_name)) return errno = ENOENT, -1;
    source_at = 0;
    return 3;
  }
  object_length = object_at = 0;
  return 4;
}
ssize_t read(int fd, void *buffer, size_t length) {
  if (fd != 3) return errno = EBADF, -1;
  if (length > source_length - source_at) length = source_length - source_at;
  memcpy(buffer, source + source_at, length);
  source_at += length;
  return (ssize_t)length;
}
off_t (lseek)(int fd, off_t offset, int whence) {
  size_t *at = fd == 3 ? &source_at : &object_at, end = fd == 3 ? source_length : object_length;
  off_t to = whence == SEEK_SET ? offset : whence == SEEK_CUR ? (off_t)*at + offset : (off_t)end + offset;
  if (to < 0 || (fd == 3 && (size_t)to > end)) return errno = EINVAL, -1;
  return (off_t)(*at = (size_t)to);
}
int close(int fd) { return 0; }
int unlink(const char *path) { return 0; }
int remove(const char *path) { return 0; }
FILE *fdopen(int fd, const char *mode) { return fd >= 0 && fd < 8 ? &files[fd] : NULL; }
FILE *fopen(const char *path, const char *mode) {
  int fd = open(path, strchr(mode, 'w') || strchr(mode, 'a') ? O_WRONLY | O_CREAT : O_RDONLY);
  return fd < 0 ? NULL : &files[fd];
}
int fclose(FILE *file) { return 0; }
int fseek(FILE *file, long offset, int whence) { return lseek(file->fd, offset, whence) < 0 ? -1 : 0; }
long ftell(FILE *file) { return (long)(file->fd == 3 ? source_at : object_at); }
size_t fread(void *buffer, size_t size, size_t count, FILE *file) {
  ssize_t got = read(file->fd, buffer, size * count);
  return got < 0 || !size ? 0 : (size_t)got / size;
}
// For linker scripts, which TinyCC reads a character at a time; this world has none.
int fgetc(FILE *file) { unsigned char c; return fread(&c, 1, 1, file) == 1 ? c : -1; }
int getc(FILE *file) { return fgetc(file); }
int ungetc(int c, FILE *file) { return c < 0 || fseek(file, -1, SEEK_CUR) ? -1 : c; }

// Lines for the page's log, from stdout and stderr.
static char line[512];
static size_t line_length;
static void say(const char *text, size_t length) {
  for (size_t i = 0; i < length; i++) {
    if (text[i] != '\n' && line_length < sizeof line) line[line_length++] = text[i];
    if (text[i] != '\n' && line_length == sizeof line) memcpy(line + sizeof line - 3, "...", 3);   // a line cut short says so
    if (text[i] == '\n') { jsConsoleLogWrite(line, line_length); jsConsoleLogFlush(); line_length = 0; }
  }
}
static void keep(const void *bytes, size_t length) {
  if (object_at + length + 4 > object_room) {
    size_t room = object_room ? object_room : 16384;
    while (object_at + length + 4 > room) room *= 2;
    unsigned char *grown = realloc(object, room);
    if (!grown) __builtin_trap();
    memset(grown + object_room, 0, room - object_room);
    object = grown, object_room = room;
  }
  memcpy(object + 4 + object_at, bytes, length);
  object_at += length;
  if (object_at > object_length) object_length = object_at;
}
size_t fwrite(const void *bytes, size_t size, size_t count, FILE *file) {
  if (file->fd == 1 || file->fd == 2) say(bytes, size * count);
  else if (file->fd == 4) keep(bytes, size * count);
  else return errno = EBADF, 0;
  return count;
}
int fputc(int c, FILE *file) { unsigned char byte = (unsigned char)c; return fwrite(&byte, 1, 1, file) ? byte : -1; }
int putchar(int c) { return fputc(c, stdout); }
int fputs(const char *text, FILE *file) { return fwrite(text, 1, strlen(text), file) ? 0 : -1; }
int puts(const char *text) { fputs(text, stdout); return fputc('\n', stdout); }
int fflush(FILE *file) { return 0; }

// ---- Formatted text -----------------------------------------------------------------------
// The forms TinyCC uses: flags - 0 + space #, a width and a precision (or *), the lengths
// hh h l ll L z j t, and the conversions d i u x X o c s p f e g %.

typedef struct { char *to; size_t room, length; } Out;
static void put(Out *out, char c) { if (out->length + 1 < out->room) out->to[out->length] = c; out->length++; }
static void pad(Out *out, char c, int n) { while (n-- > 0) put(out, c); }

static void number(Out *out, uintmax_t value, int negative, unsigned base, int upper, int left,
                   int zero, int width, int precision, const char *sign) {
  char digits[64]; int n = 0;
  const char *set = upper ? "0123456789ABCDEF" : "0123456789abcdef";
  do digits[n++] = set[value % base]; while (value /= base);
  if (precision == 0 && n == 1 && digits[0] == '0') n = 0;
  int zeros = precision > n ? precision - n : 0, length = n + zeros + (int)strlen(sign) + negative;
  if (precision >= 0) zero = 0;
  if (!left && !zero) pad(out, ' ', width - length);
  if (negative) put(out, '-'); else for (const char *s = sign; *s; s++) put(out, *s);
  if (!left && zero) pad(out, '0', width - length);
  pad(out, '0', zeros);
  while (n) put(out, digits[--n]);
  if (left) pad(out, ' ', width - length);
}

// A float with a fixed number of decimals; enough for TinyCC's statistics (-bench).
static void decimal(Out *out, long double value, int precision, int left, int width) {
  char text[80]; size_t n = 0;
  if (precision < 0) precision = 6;
  if (precision > 18) precision = 18;
  if (value < 0) text[n++] = '-', value = -value;
  long double scale = 1; for (int i = 0; i < precision; i++) scale *= 10;
  if (value * scale >= 1e19L) { memcpy(text + n, "inf", 3); n += 3; }
  else {
    uintmax_t all = (uintmax_t)(value * scale + 0.5L), whole = all / (uintmax_t)scale, part = all % (uintmax_t)scale;
    char digits[24]; int d = 0;
    do digits[d++] = (char)('0' + whole % 10); while (whole /= 10);
    while (d) text[n++] = digits[--d];
    if (precision) {
      text[n++] = '.';
      for (int i = precision - 1; i >= 0; i--) { text[n + i] = (char)('0' + part % 10); part /= 10; }
      n += precision;
    }
  }
  if (!left) pad(out, ' ', width - (int)n);
  for (size_t i = 0; i < n; i++) put(out, text[i]);
  if (left) pad(out, ' ', width - (int)n);
}

int vsnprintf(char *to, size_t room, const char *format, va_list ap) {
  Out out = {to, room, 0};
  for (const char *f = format; *f; f++) {
    if (*f != '%') { put(&out, *f); continue; }
    int left = 0, zero = 0, alt = 0, width = 0, precision = -1, size = 0;
    const char *sign = "";
    for (;; f++) {
      if (f[1] == '-') left = 1; else if (f[1] == '0') zero = 1; else if (f[1] == '#') alt = 1;
      else if (f[1] == '+') sign = "+"; else if (f[1] == ' ') { if (!*sign) sign = " "; }
      else break;
    }
    if (f[1] == '*') { width = va_arg(ap, int); if (width < 0) left = 1, width = -width; f++; }
    else while (f[1] >= '0' && f[1] <= '9') width = width * 10 + (*++f - '0');
    if (f[1] == '.') {
      f++, precision = 0;
      if (f[1] == '*') { precision = va_arg(ap, int); f++; }
      else while (f[1] >= '0' && f[1] <= '9') precision = precision * 10 + (*++f - '0');
    }
    for (;; f++) {
      if (f[1] == 'h') size = size == -1 ? -2 : -1;
      else if (f[1] == 'l' || f[1] == 'q') size++;
      else if (f[1] == 'L') size = 3;
      else if (f[1] == 'j') size = 2;                     // intmax_t: 64 bits
      else if (f[1] == 'z' || f[1] == 't') size = 1;      // size_t, ptrdiff_t: a long, 32 bits here
      else break;
    }
    char c = *++f;
    if (!c) break;
    switch (c) {
      case 'd': case 'i': {
        intmax_t v = size >= 2 ? va_arg(ap, long long) : size == 1 ? va_arg(ap, long) : va_arg(ap, int);
        if (size == -1) v = (short)v; else if (size == -2) v = (signed char)v;
        number(&out, v < 0 ? -(uintmax_t)v : (uintmax_t)v, v < 0, 10, 0, left, zero, width, precision, sign);
        break;
      }
      case 'u': case 'x': case 'X': case 'o': case 'p': {
        uintmax_t v = c == 'p' ? (uintptr_t)va_arg(ap, void *) : size >= 2 ? va_arg(ap, unsigned long long)
                    : size == 1 ? va_arg(ap, unsigned long) : va_arg(ap, unsigned);
        if (size == -1) v = (unsigned short)v; else if (size == -2) v = (unsigned char)v;
        unsigned base = c == 'u' ? 10 : c == 'o' ? 8 : 16;
        number(&out, v, 0, base, c == 'X', left, zero, width, precision,
               (alt || c == 'p') && base == 16 && v ? (c == 'X' ? "0X" : "0x") : alt && base == 8 ? "0" : "");
        break;
      }
      case 'c': if (!left) pad(&out, ' ', width - 1); put(&out, (char)va_arg(ap, int)); if (left) pad(&out, ' ', width - 1); break;
      case 's': {
        const char *s = va_arg(ap, const char *);
        if (!s) s = "(null)";
        int n = 0; while (s[n] && (precision < 0 || n < precision)) n++;
        if (!left) pad(&out, ' ', width - n);
        for (int i = 0; i < n; i++) put(&out, s[i]);
        if (left) pad(&out, ' ', width - n);
        break;
      }
      case 'f': case 'F': case 'e': case 'E': case 'g': case 'G':
        decimal(&out, size == 3 ? va_arg(ap, long double) : va_arg(ap, double), c == 'g' || c == 'G' ? (precision < 0 ? 0 : precision) : precision, left, width);
        break;
      case '%': put(&out, '%'); break;
      default: put(&out, '%'); put(&out, c);
    }
  }
  if (room) to[out.length < room ? out.length : room - 1] = 0;
  return (int)out.length;
}
int snprintf(char *to, size_t room, const char *format, ...) {
  va_list ap; va_start(ap, format); int n = vsnprintf(to, room, format, ap); va_end(ap); return n;
}
int sprintf(char *to, const char *format, ...) {
  va_list ap; va_start(ap, format); int n = vsnprintf(to, SIZE_MAX, format, ap); va_end(ap); return n;
}
static int vfprintf_(FILE *file, const char *format, va_list ap) {
  va_list again; va_copy(again, ap);
  int n = vsnprintf(NULL, 0, format, ap);
  char *text = malloc((size_t)n + 1);
  if (!text) __builtin_trap();
  vsnprintf(text, (size_t)n + 1, format, again);
  va_end(again);
  fwrite(text, 1, (size_t)n, file);
  free(text);
  return n;
}
int vfprintf(FILE *file, const char *format, va_list ap) { return vfprintf_(file, format, ap); }
int fprintf(FILE *file, const char *format, ...) {
  va_list ap; va_start(ap, format); int n = vfprintf_(file, format, ap); va_end(ap); return n;
}
int printf(const char *format, ...) {
  va_list ap; va_start(ap, format); int n = vfprintf_(stdout, format, ap); va_end(ap); return n;
}
// Only what TinyCC asks of sscanf: numbers with %d, and other characters as they are.
int sscanf(const char *text, const char *format, ...) {
  va_list ap; va_start(ap, format);
  int found = 0;
  for (const char *f = format; *f; f++) {
    if (f[0] == '%' && f[1] == 'd') {
      char *end; long v = strtol(text, &end, 10);
      if (end == text) break;
      *va_arg(ap, int *) = (int)v, text = end, found++, f++;
    } else if (*text == *f) text++;
    else break;
  }
  va_end(ap);
  return found;
}

// ---- The rest of the system ---------------------------------------------------------------

// TinyCC calls exit() after an error. Its longjmp() does not return to the compiler (TinyCC's
// libtcc.c in this version replaces it with exit), so the call ends here, with a trap.
_Noreturn void exit(int status) { (void)status; __builtin_trap(); }
// wasm-ld asks for this when it links the module. libc's copy is in the same file as its own
// exit(), which this file replaces. Nothing here has destructors to run.
void __wasm_call_dtors(void) {}
_Noreturn void __assert_fail(const char *what, const char *file, int line, const char *function) {
  fprintf(stderr, "%s:%d: %s: Assertion `%s' failed.\n", file, line, function, what);
  __builtin_trap();
}
char *getenv(const char *name) { return NULL; }
// TinyCC compares two file names by their full paths. Every name here is already one.
char *realpath(const char *name, char *to) { return to ? strcpy(to, name) : strdup(name); }
char *getcwd(char *to, size_t room) { if (room < 2) return errno = ERANGE, NULL; return strcpy(to, "/"); }
time_t time(time_t *t) { if (t) *t = 0; return 0; }
struct timeval;
int gettimeofday(struct timeval *tv, void *zone) { memset(tv, 0, 16); return 0; }
struct tm *localtime(const time_t *t) { static struct tm epoch = {.tm_mday = 1, .tm_year = 70, .tm_wday = 4}; return &epoch; }
// TinyCC jumps out of a compile that has an error, after it printed the error: here that ends
// the call with a trap (build.sh writes the setjmp.h that TinyCC sees).
_Noreturn void longjmp(int *env, int value) { __builtin_trap(); }
// One thread only: TinyCC's lock has nothing to wait for.
typedef struct { int unused; } sem_t;
int sem_init(sem_t *s, int shared, unsigned value) { return 0; }
int sem_wait(sem_t *s) { return 0; }
int sem_post(sem_t *s) { return 0; }

// ---- What the page calls ------------------------------------------------------------------

EXPORT(allocUint8) void *allocUint8(uint32_t length) { return malloc(length ? length : 1); }

// Reads one JSON string at *p, unescaped in place into `to`. Returns its end, or NULL.
static char *json_string(char *p, char *to) {
  if (*p++ != '"') return NULL;
  while (*p != '"') {
    if (!*p) return NULL;
    if (*p != '\\') { *to++ = *p++; continue; }
    if (!p[1]) return NULL;
    switch (*++p) {
      case 'n': *to++ = '\n'; break; case 't': *to++ = '\t'; break; case 'r': *to++ = '\r'; break;
      case 'b': *to++ = '\b'; break; case 'f': *to++ = '\f'; break;
      case 'u': {
        unsigned v = 0;
        for (int i = 0; i < 4; i++) { char c = *++p; if (!c) return NULL; v = v * 16 + (unsigned)(c <= '9' ? c - '0' : (c | 32) - 'a' + 10); }
        if (v < 0x80) *to++ = (char)v;
        else if (v < 0x800) *to++ = (char)(0xc0 | v >> 6), *to++ = (char)(0x80 | (v & 63));
        else *to++ = (char)(0xe0 | v >> 12), *to++ = (char)(0x80 | (v >> 6 & 63)), *to++ = (char)(0x80 | (v & 63));
        break;
      }
      default: *to++ = *p;
    }
    p++;
  }
  *to = 0;
  return p + 1;
}

EXPORT(compile_program) unsigned char *compile_program(char *options, const char *code) {
  static char *argv[66];
  int argc = 0;
  argv[argc++] = "tcc";
  argv[argc++] = "-fno-asynchronous-unwind-tables";  // no .eh_frame: xv6 does not unwind
  char *p = options;
  while (*p == ' ') p++;
  if (*p++ != '[') __builtin_trap();
  for (;;) {
    while (*p == ' ' || *p == ',') p++;
    if (*p == ']') break;
    if (argc == 65) __builtin_trap();
    char *start = p;
    if (!(p = json_string(p, start))) __builtin_trap();
    argv[argc++] = start;
  }
  argv[argc] = NULL;
  // The file to compile is the last argument that is not an option.
  for (int i = 1; i < argc; i++) if (argv[i][0] != '-') source_name = argv[i];
  source = code, source_length = strlen(code);
  object_length = object_at = 0;
  main(argc, argv);
  if (line_length) say("\n", 1);
  keep("", 0);                                 // makes room for the size even if nothing was written
  object[0] = (unsigned char)object_length, object[1] = (unsigned char)(object_length >> 8);
  object[2] = (unsigned char)(object_length >> 16), object[3] = (unsigned char)(object_length >> 24);
  return object;
}
