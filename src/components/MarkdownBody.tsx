import React from 'react';
import { Text, View } from 'react-native';
import { colors, fonts } from '@/theme/tokens';

export function MarkdownBody({ markdown }: { markdown: string }) {
  const blocks = markdown
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <View style={{ gap: 10 }}>
      {blocks.map((block, index) => {
        if (block.startsWith('## ')) {
          return (
            <Text
              key={index}
              accessibilityRole="header"
              style={{
                marginTop: index === 0 ? 6 : 12,
                fontFamily: fonts.displayBold,
                fontSize: 19,
                lineHeight: 24,
                color: colors.ink,
              }}
            >
              {block.replace(/^##\s+/, '')}
            </Text>
          );
        }
        return (
          <Text
            key={index}
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 16,
              lineHeight: 26,
              color: colors.inkSoft,
            }}
          >
            {block}
          </Text>
        );
      })}
    </View>
  );
}
