#include <Arduino.h>
#include <esp_system.h>
#include <esp_heap_caps.h>

#include "App/Bootstrap.h"
#include "Core/SystemLimits.h"

SET_LOOP_TASK_STACK_SIZE(Limits::Core::Task::ArduinoLoopStackSize)

void setup()
{
    Serial.begin(115200);
    Serial.println("[BOOT-DIAG] setup entered");
    Serial.printf("[BOOT-DIAG] reset_reason=%d flash_bytes=%lu flash_hz=%lu flash_mode=%d psram_found=%d psram_bytes=%lu heap_free=%lu internal_free=%lu psram_free=%lu\n",
        (int)esp_reset_reason(), (unsigned long)ESP.getFlashChipSize(),
        (unsigned long)ESP.getFlashChipSpeed(), (int)ESP.getFlashChipMode(),
        (int)psramFound(), (unsigned long)ESP.getPsramSize(),
        (unsigned long)ESP.getFreeHeap(),
        (unsigned long)heap_caps_get_free_size(MALLOC_CAP_INTERNAL | MALLOC_CAP_8BIT),
        (unsigned long)ESP.getFreePsram());
    Serial.flush();
    Bootstrap::run();
    Serial.println("[BOOT-DIAG] setup returned");
    Serial.flush();
}

void loop()
{
    Bootstrap::loop();
}
