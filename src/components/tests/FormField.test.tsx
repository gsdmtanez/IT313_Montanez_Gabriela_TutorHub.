
import React from 'react';
import { describe, it, expect, jest } from '@jest/globals';
import { render, fireEvent } from '@testing-library/react-native';
import FormField from '../FormField';

describe('FormField', () => {
  it('renders the field label', async () => {
    const { getByText } = await render(
      <FormField label="Student ID" />,
    );

    expect(getByText('Student ID')).toBeTruthy();
  });

  it('displays the placeholder', async () => {
    const { getByPlaceholderText } = await render(
      <FormField
        label="Student ID"
        placeholder="Enter your ID"
      />,
    );

    expect(
      getByPlaceholderText('Enter your ID'),
    ).toBeTruthy();
  });

  it('calls onChangeText when text is entered', async () => {
    const mockChange = jest.fn();

    const { getByPlaceholderText } = await render(
      <FormField
        label="Student ID"
        placeholder="Enter your ID"
        onChangeText={mockChange}
      />,
    );

    await fireEvent.changeText(
      getByPlaceholderText('Enter your ID'),
      '1234567890',
    );

    expect(mockChange).toHaveBeenCalledWith('1234567890');
  });

  it('displays the validation error', async () => {
    const { getByText } = await render(
      <FormField
        label="Student ID"
        error="Student ID is required."
      />,
    );

    expect(
      getByText('Student ID is required.'),
    ).toBeTruthy();
  });
});
