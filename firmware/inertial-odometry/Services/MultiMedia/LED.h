
/*******************************************************************************
 * Copyright (c) 2024.
 * Open-Source Underwater Robotics Contributors.
 * All rights reserved.
 ******************************************************************************/

#ifndef FINEMOTE_LED_H
#define FINEMOTE_LED_H

#include "ProjectConfig.h"

#ifdef LED_MODULE
class LED {
public:
    static void Toggle() {
        HAL_GPIO_TogglePin(LED_GPIO_Port, LED_Pin);
    }

    LED() {
        PeripheralsInit::GetInstance();
    }
};
#endif

#endif
