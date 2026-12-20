
import React from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import PrimaryButton from '@/components/PrimaryButton';

type StatusViewProps = {
  type: 'loading' | 'error' | 'empty';
  message?: string;
  onRetry?: () => void;
};

const StatusView: React.FC<StatusViewProps> = ({
  type,
  message,
  onRetry,
}) => {
  if (type === 'loading') {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#21166B" />
        <Text style={styles.message}>
          {message || 'Loading...'}
        </Text>
      </View>
    );
  }

  if (type === 'error') {
    return (
      <View style={styles.container}>
        <Text style={styles.icon}>!</Text>

        <Text style={styles.title}>
          Something went wrong
        </Text>

        <Text style={styles.message}>
          {message || 'Unable to load data. Please try again.'}
        </Text>

        {onRetry && (
          <PrimaryButton
            title="Try Again"
            onPress={onRetry}
            style={styles.button}
          />
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.emptyIcon}>⌕</Text>

      <Text style={styles.title}>
        No sessions found
      </Text>

      <Text style={styles.message}>
        {message || 'No sessions match your search.'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  icon: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: '#FEE2E2',
    color: '#DC2626',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    textAlignVertical: 'center',
    overflow: 'hidden',
  },

  emptyIcon: {
    fontSize: 42,
    color: '#9CA3AF',
    marginBottom: 10,
  },

  title: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 12,
    marginBottom: 6,
  },

  message: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
  },

  button: {
    width: 150,
    marginTop: 18,
  },
});

export default StatusView;

