// Copyright (c) 2025.
// Open-Source Underwater Robotics Contributors.
// All rights reserved.

#include "Task.h"

#include "MultiMedia/BeepMusic.h"

void TaskBeepMusic() {
    BeepMusic::MusicChannels[0].BeepService();
}
TASK_EXPORT(TaskBeepMusic);
