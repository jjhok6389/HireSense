import { Bot, Send, User } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@/hooks/use-theme';

interface ChatBubbleProps {
  sender: 'ai' | 'user';
  text: string;
}

export function ChatBubble({ sender, text }: ChatBubbleProps) {
  const { colors, radius, typography } = useTheme();
  const isUser = sender === 'user';

  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAi]}>
      {!isUser ? (
        <View style={[styles.avatar, { backgroundColor: colors.primaryMuted }]}>
          <Bot size={18} color={colors.primary} />
        </View>
      ) : null}
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: isUser ? colors.chatUserBubble : colors.chatAiBubble,
            borderRadius: radius.lg,
            borderColor: isUser ? 'transparent' : colors.border,
          },
          isUser ? styles.bubbleUser : styles.bubbleAi,
        ]}
      >
        {!isUser ? (
          <Text style={[styles.senderLabel, { color: colors.primary, ...typography.caption }]}>
            AI 면접관
          </Text>
        ) : null}
        <Text
          style={[
            styles.text,
            {
              color: isUser ? colors.chatUserText : colors.chatAiText,
              ...typography.body,
            },
          ]}
        >
          {text}
        </Text>
      </View>
      {isUser ? (
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <User size={18} color="#FFFFFF" />
        </View>
      ) : null}
    </View>
  );
}

interface ChatInputBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatInputBar({
  value,
  onChangeText,
  onSend,
  disabled,
  placeholder = '답변 입력...',
}: ChatInputBarProps) {
  const { colors, radius, typography } = useTheme();
  const canSend = !disabled && value.trim().length > 0;

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: colors.background,
            borderColor: colors.border,
            borderRadius: radius.xl,
          },
        ]}
      >
        <TextInput
          style={[styles.input, { color: colors.text, ...typography.body }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          editable={!disabled}
          multiline
          maxLength={2000}
        />
      </View>
      <TouchableOpacity
        onPress={onSend}
        disabled={!canSend || disabled}
        style={[
          styles.sendBtn,
          {
            backgroundColor: canSend ? colors.primary : colors.borderLight,
            borderRadius: radius.full,
          },
        ]}
      >
        <Send size={18} color={canSend ? '#FFFFFF' : colors.textMuted} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'flex-end',
    gap: 8,
  },
  rowAi: {
    justifyContent: 'flex-start',
  },
  rowUser: {
    justifyContent: 'flex-end',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
  },
  bubbleAi: {
    borderBottomLeftRadius: 4,
  },
  bubbleUser: {
    borderBottomRightRadius: 4,
    borderWidth: 0,
  },
  senderLabel: {
    fontWeight: '600',
    marginBottom: 4,
  },
  text: {
    lineHeight: 22,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    gap: 8,
  },
  inputWrap: {
    flex: 1,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    maxHeight: 120,
  },
  input: {
    flex: 1,
    minHeight: 24,
    maxHeight: 100,
    padding: 0,
  },
  sendBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
