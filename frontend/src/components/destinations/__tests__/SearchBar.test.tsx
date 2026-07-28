import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from '../SearchBar';

describe('SearchBar', () => {
  it('renders with placeholder text', () => {
    render(<SearchBar value="" onChange={jest.fn()} />);
    expect(screen.getByPlaceholderText('Search destinations...')).toBeInTheDocument();
  });

  it('renders with custom placeholder', () => {
    render(<SearchBar value="" onChange={jest.fn()} placeholder="Find places..." />);
    expect(screen.getByPlaceholderText('Find places...')).toBeInTheDocument();
  });

  it('displays the current value', () => {
    render(<SearchBar value="Hagia" onChange={jest.fn()} />);
    expect(screen.getByDisplayValue('Hagia')).toBeInTheDocument();
  });

  it('calls onChange when typing', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<SearchBar value="" onChange={onChange} />);
    const input = screen.getByLabelText('Search destinations');
    await user.type(input, 'H');
    expect(onChange).toHaveBeenCalled();
  });

  it('shows clear button when value is not empty', () => {
    render(<SearchBar value="Hagia" onChange={jest.fn()} />);
    expect(screen.getByLabelText('Clear search')).toBeInTheDocument();
  });

  it('hides clear button when value is empty', () => {
    render(<SearchBar value="" onChange={jest.fn()} />);
    expect(screen.queryByLabelText('Clear search')).not.toBeInTheDocument();
  });

  it('calls onChange with empty string when clear button clicked', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<SearchBar value="Hagia" onChange={onChange} />);
    await user.click(screen.getByLabelText('Clear search'));
    expect(onChange).toHaveBeenCalledWith('');
  });
});