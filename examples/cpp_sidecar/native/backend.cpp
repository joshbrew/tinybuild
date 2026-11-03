#include <charconv>
#include <cstdint>
#include <iostream>
#include <string>
#ifdef _WIN32
#include <process.h>
#define process_id _getpid
#else
#include <unistd.h>
#define process_id getpid
#endif
int main() {
  std::cout << "ready " << process_id() << std::endl;
  std::string line;
  while (std::getline(std::cin, line)) {
    std::uint64_t value = 0;
    auto parsed = std::from_chars(line.data(), line.data() + line.size(), value);
    if (parsed.ec != std::errc{} || parsed.ptr != line.data() + line.size() || value > 1000000) {
      std::cout << "error: use an integer from 0 to 1000000" << std::endl;
      continue;
    }
    std::cout << value * value << std::endl;
  }
}
