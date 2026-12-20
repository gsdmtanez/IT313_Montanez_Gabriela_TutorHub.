
import React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
} from 'react-native';

type FilterChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

const FilterChip: React.FC<FilterChipProps> = ({
  label,
  selected,
  onPress,
}) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selectedChip,
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={[
          styles.text,
          selected && styles.selectedText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 8,
  },

  selectedChip: {
    backgroundColor: '#21166B',
    borderColor: '#21166B',
  },

  pressed: {
    opacity: 0.7,
  },

  text: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },

  selectedText: {
    color: '#FFFFFF',
  },
});

FilterChip.displayName = 'FilterChip';

export default React.memo(FilterChip);
