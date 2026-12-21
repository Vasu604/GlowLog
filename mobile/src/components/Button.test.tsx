import { render } from '@testing-library/react-native';
import { Button } from './Button';
import { ThemeProvider } from '../theme/ThemeProvider';

describe('Button', () => {
  it('renders an accessible label', () => {
    const { getByLabelText } = render(
      <ThemeProvider>
        <Button label="Start skin scan" />
      </ThemeProvider>,
    );
    expect(getByLabelText('Start skin scan')).toBeTruthy();
  });
});
