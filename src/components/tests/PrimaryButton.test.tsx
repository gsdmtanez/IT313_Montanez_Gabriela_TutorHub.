
import React from 'react';
import { describe, it, expect, jest } from '@jest/globals';
import { render, fireEvent } from '@testing-library/react-native';
import PrimaryButton from '../PrimaryButton';

describe('PrimaryButton', () => {
  it('renders the button title', async () => {
    const { getByText } = await render(
      <PrimaryButton title="Book Session" onPress={() => {}} />,
    );

    expect(getByText('Book Session')).toBeTruthy();
  });

  it('calls onPress when pressed', async () => {
    const mockPress = jest.fn();

    const { getByText } = await render(
      <PrimaryButton title="Submit" onPress={mockPress} />,
    );

    await fireEvent.press(getByText('Submit'));

    expect(mockPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', async () => {
    const mockPress = jest.fn();

    const { getByText } = await render(
      <PrimaryButton
        title="Submit"
        onPress={mockPress}
        disabled
      />,
    );

    await fireEvent.press(getByText('Submit'));

    expect(mockPress).not.toHaveBeenCalled();
  });

  it('does not display the title while loading', async () => {
    const { queryByText } = await render(
      <PrimaryButton
        title="Loading"
        onPress={() => {}}
        loading
      />,
    );

    expect(queryByText('Loading')).toBeNull();
  });
});
