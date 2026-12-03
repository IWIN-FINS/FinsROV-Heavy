/*******************************************************************************
* Copyright (c) 2024.
 * Open-Source Underwater Robotics Contributors.
 * All rights reserved.
 ******************************************************************************/

#ifndef FINEMOTE_VERIFY_H
#define FINEMOTE_VERIFY_H

#include "etl/crc.h"

uint8_t CRC8Calc(uint8_t *data, uint16_t length);

uint16_t CRC16Calc(uint8_t *data, uint16_t length);

uint32_t CRC32Calc(uint8_t *data,uint16_t length);

uint8_t ADD8Calc(uint8_t *data,uint16_t length);

#endif
