/*******************************************************************************
* Copyright (c) 2023.
 * Open-Source Underwater Robotics Contributors.
 * All rights reserved.
 ******************************************************************************/

#include "Task.h"

void RunAllTasks() {
    extern const TaskFunc_t Tasks$$Base;
    extern const TaskFunc_t Tasks$$Limit;

    const TaskFunc_t *funcPtr;
    for(funcPtr = &Tasks$$Base; funcPtr < &Tasks$$Limit; funcPtr++) {
        (*funcPtr)();
    }
}
