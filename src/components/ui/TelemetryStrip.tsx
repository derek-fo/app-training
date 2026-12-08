import React from 'react';
import { Text, View } from 'react-native';

export interface TelemetryCell {
  label: string;
  value: string;
  unit?: string;
}

interface TelemetryStripProps {
  brandTitle: string;
  brandSubtitle?: string;
  systemCode?: string;
  statusLabel?: string;
  cells: TelemetryCell[];
  footerBigNumber?: string;
  footerCaption?: string;
}

/**
 * Recessed dark chassis module inspired by the "Nova Dynamics | 07.12 | 12 | 5.302" display.
 */
export function TelemetryStrip({
  brandTitle,
  brandSubtitle,
  systemCode = 'ORION // N05',
  statusLabel = 'TELEMETRIA ATIVA',
  cells,
  footerBigNumber,
  footerCaption,
}: TelemetryStripProps) {
  return (
    <View className="bg-panel-dark border-2 border-hairline-strong rounded-sm p-3 overflow-hidden">
      {/* Top chassis micro header */}
      <View className="flex-row items-center justify-between mb-2.5">
        <View className="flex-row items-center gap-2">
          <View className="w-2 h-2 rounded-full bg-signal" />
          <Text className="font-mono-bold text-[10px] tracking-[1.8px] text-[#C8D8CC] uppercase">
            {systemCode}
          </Text>
        </View>
        <Text className="font-mono text-[10px] tracking-[1.3px] text-[#85968A] uppercase">
          {statusLabel}
        </Text>
      </View>

      <View className="w-full h-[1px] bg-[#333A36] mb-2.5" />

      {/* Solid Mars Signal Orange telemetry ribbon */}
      <View className="bg-signal rounded-[2px] px-3 py-3">
        <View className="flex-row items-center justify-between mb-2 pb-2 border-b border-[#111211]/25">
          <View className="flex-1 pr-2">
            <Text className="font-display text-[14px] text-[#111211] leading-tight uppercase">
              {brandTitle}
            </Text>
            {brandSubtitle && (
              <Text className="font-mono text-[10px] text-[#111211]/80 uppercase tracking-[1px] mt-0.5">
                {brandSubtitle}
              </Text>
            )}
          </View>
          <View className="px-2 py-0.5 bg-[#111211] rounded-[2px]">
            <Text className="font-mono-bold text-[10px] text-[#C8D8CC] tracking-[1.4px]">
              ONLINE
            </Text>
          </View>
        </View>

        <View className="flex-row items-stretch">
          {cells.map((cell, index) => (
            <View
              key={cell.label}
              className={`flex-1 ${
                index > 0 ? 'pl-3 border-l border-[#111211]/25' : ''
              } ${index < cells.length - 1 ? 'pr-2' : ''}`}
            >
              <View className="flex-row items-baseline gap-1">
                <Text className="font-mono-bold text-[19px] text-[#111211] tracking-tight">
                  {cell.value}
                </Text>
                {cell.unit && (
                  <Text className="font-mono-bold text-[10px] text-[#111211]/80 uppercase">
                    {cell.unit}
                  </Text>
                )}
              </View>
              <Text
                numberOfLines={1}
                className="font-mono-medium text-[9px] text-[#111211]/85 uppercase tracking-[1px] mt-0.5"
              >
                {cell.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Lower chassis readout with luminous sage display number */}
      {footerBigNumber && (
        <View className="flex-row items-center justify-between mt-2.5 pt-2 border-t border-[#262B28]">
          <View className="flex-row items-center gap-3 flex-1 pr-2">
            <Text className="font-display text-[30px] leading-[32px] text-[#C8D8CC] tracking-tighter">
              {footerBigNumber}
            </Text>
            {footerCaption && (
              <Text className="font-mono text-[10px] text-[#85968A] leading-[14px] flex-1">
                {footerCaption}
              </Text>
            )}
          </View>
          <View className="items-end gap-1">
            <View className="w-10 h-[2px] bg-signal" />
            <View className="w-7 h-[2px] bg-[#C8D8CC]" />
          </View>
        </View>
      )}
    </View>
  );
}
