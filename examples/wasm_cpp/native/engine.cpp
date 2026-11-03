#include "settings.h"
extern "C" float sum_squares(const float* values, int count) {
  float result = 0;
  for (int i = 0; i < count; ++i) result += values[i] * values[i];
  return result * ENGINE_GAIN;
}
