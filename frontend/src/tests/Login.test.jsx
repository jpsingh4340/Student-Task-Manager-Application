import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import Login from '../pages/Login';

// Testing Login Component Functionality
test('allows student to type email into the login form', () => {
  render(
    <BrowserRouter>
      <Login />
    </BrowserRouter>
  );

  // find the email input field by its placeholder text
  const emailInput = screen.getByPlaceholderText('Enter your email');
  
  //user typing a meaningful email value
  fireEvent.change(emailInput, { target: { value: 'test@student.com' } });
  
  //Test if the input successfully recorded
  expect(emailInput.value).toBe('test@student.com');
});

//Testing Password Input
test('allows student to type password into the login form', () => {
  render(
    <BrowserRouter>
      <Login />
    </BrowserRouter>
  );

  // Find the password input field
  const passwordInput = screen.getByPlaceholderText('Enter your password');
  
  // Simulate typing a password
  fireEvent.change(passwordInput, { target: { value: '1234' } });
  
  //Test if the input successfully recorded the password
  expect(passwordInput.value).toBe('1234');
});
