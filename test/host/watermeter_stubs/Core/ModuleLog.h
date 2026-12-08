#pragma once
#include <cstdarg>
#include <cstdlib>
#include <cstdio>
#include <string>
#include <vector>
inline std::vector<std::string> hostAuditLogs;
inline void hostAuditLog(const char* fmt, ...) __attribute__((format(printf,1,2)));
inline void hostAuditLog(const char* fmt, ...) {
    char line[160];
    va_list ap;
    va_start(ap, fmt);
    const int n = vsnprintf(line, sizeof(line), fmt, ap);
    va_end(ap);
    if (n < 0 || n >= int(sizeof(line))) std::abort();
    hostAuditLogs.emplace_back(line);
}
#define LOGI(...) hostAuditLog(__VA_ARGS__)
#define LOGW(...) hostAuditLog(__VA_ARGS__)
