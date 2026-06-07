import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';

// Testing Dashboard Tab Functionality
test('switches to My Tasks view when tab is clicked', () => {
  // Render the Dashboard component
  render(
    <BrowserRouter>
      <Dashboard />
    </BrowserRouter>
  );

  // Find the "My Tasks" button 
  const myTasksTab = screen.getByText('My Tasks');
  
  // Simulate clicking the tab
  fireEvent.click(myTasksTab);
  
  const header = screen.getByRole('heading', { level: 1 });
  expect(header.textContent).toBe('My Tasks');
});

//Testing Add Task UI Interaction
test('opens the Add Task form when + Add task button is clicked', () => {
  render(
    <BrowserRouter>
      <Dashboard />
    </BrowserRouter>
  );

  // Find the "+ Add task" button
  const addTaskBtn = screen.getByText('+ Add task');
  
  // Simulate clicking the button
  fireEvent.click(addTaskBtn);
  
  //The form should open and display the form header "Create a new task"
  const formHeader = screen.getByText('Create a new task');
  expect(formHeader).toBeInTheDocument();
});
