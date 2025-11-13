/**
 * Members: Roman Kafitulin
 * Course: CSD122 (Fall 2025)
 * Project: Calculator
 */

// ================================
// DOM REFERENCES
// ================================

// Display where the current expression or result is shown
const displayScreenElement = document.getElementById('screen');
// Container for input/validation error messages
const errorMessageContainer = document.getElementById('error');
// Container that will hold dynamically created keypad buttons
const keypadContainerElement = document.getElementById('keys');

// ================================
// KEYPAD LAYOUT
// ================================

// Ordered list of button labels; order defines visual rows in the keypad
const keypadLayoutLabels = [
  '7','8','9','/',
  '4','5','6','*',
  '1','2','3','-',
  '0','.','←','+',
  'C','='
];

// ================================
// DYNAMIC KEYPAD RENDER (REPETITION)
// ================================

// Create buttons from the layout using a loop (demonstrates repetition requirement).
// Each button forwards its label to a single input handler.
for (const buttonLabel of keypadLayoutLabels) {
  const keypadButtonElement = document.createElement('button');
  keypadButtonElement.textContent = buttonLabel;

  // Semantic CSS classes (update your styles.css accordingly):
  //  - .operator for math operators (+, -, *, /)
  //  - .equals for "="
  //  - .clear for "C"
  if ('/*-+'.includes(buttonLabel)) keypadButtonElement.classList.add('operator');
  if (buttonLabel === '=') keypadButtonElement.classList.add('equals');
  if (buttonLabel === 'C') keypadButtonElement.classList.add('clear');

  // On click, route the label to the unified input handler
  keypadButtonElement.addEventListener('click', () => handleInputKey(buttonLabel));

  // Append the button to the keypad container
  keypadContainerElement.appendChild(keypadButtonElement);
}

// ================================
/** APPLICATION STATE */
// ================================

// String that accumulates the current mathematical expression, e.g., "12+3.5/7"
let currentExpression = '';

// ================================
// HELPER FUNCTIONS
// ================================

/**
 * Set or clear the visible error message.
 * Pass an empty string to clear the message.
 * @param {string} messageText
 */
function setErrorMessage(messageText = '') {
  errorMessageContainer.textContent = messageText;
}

/**
 * Render the current expression to the display screen.
 * Shows "0" for an empty expression.
 * Applies a simple length limit to keep the UI tidy.
 */
function renderExpressionToScreen() {
  const textToDisplay = currentExpression.length ? currentExpression : '0';
  displayScreenElement.textContent = textToDisplay.slice(0, 18);
}

/**
 * Return the last numeric segment after the most recent operator.
 * Used to prevent more than one decimal point within a single number.
 * @param {string} sourceExpression
 * @returns {string}
 */
function getLastNumberChunk(sourceExpression) {
  // Split on + - * /
  const splitByOperators = sourceExpression.split(/[\+\-\*\/]/);
  // Return the rightmost fragment (or empty string)
  return splitByOperators[splitByOperators.length - 1] || '';
}

// ================================
// INPUT HANDLING AND VALIDATION
// ================================

/**
 * Handle a single input key (from button or keyboard).
 * Includes commands (clear, backspace, evaluate) and validation rules.
 * @param {string} inputKey
 */
function handleInputKey(inputKey) {
  // Clear any previous error message on new action
  setErrorMessage('');

  // 1) Commands
  if (inputKey === 'C') {
    // Clear the entire expression
    currentExpression = '';
    renderExpressionToScreen();
    return;
  }
  if (inputKey === '←') {
    // Remove the last character (backspace)
    currentExpression = currentExpression.slice(0, -1);
    renderExpressionToScreen();
    return;
  }
  if (inputKey === '=') {
    // Attempt to evaluate the expression
    evaluateCurrentExpression();
    return;
  }

  // 2) Operator validation
  const operatorCharacters = '+-*/';
  const lastCharacterInExpression = currentExpression.slice(-1);

  // Disallow: starting with an operator OR placing two operators in a row
  // (Unary minus not implemented here for simplicity — requirement does not ask for it.)
  if (
    operatorCharacters.includes(inputKey) &&
    (!currentExpression || operatorCharacters.includes(lastCharacterInExpression))
  ) {
    setErrorMessage('Invalid operator placement');
    return;
  }

  // 3) Decimal validation: only one dot in the current number chunk
  if (inputKey === '.') {
    const lastNumericChunk = getLastNumberChunk(currentExpression);
    if (lastNumericChunk.includes('.')) {
      setErrorMessage('Only one dot per number');
      return;
    }
  }

  // 4) If valid, append the character and re-render
  currentExpression += inputKey;
  renderExpressionToScreen();
}

// ================================
// EVALUATION
// ================================

/**
 * Validate and evaluate the current expression.
 * Guard rails:
 *  - expression is not empty
 *  - expression does not end with operator or dot
 *  - no division by zero ("/0" or "/ 0", but allow "/0.5")
 *  - only allowed characters (digits, operators, dot, whitespace)
 *  - finite numeric result (not Infinity/NaN)
 */
function evaluateCurrentExpression() {
  if (!currentExpression) {
    setErrorMessage('Nothing to evaluate');
    return;
  }

  // Expression cannot end with an operator or a dot
  if (/[+\-*/.]$/.test(currentExpression)) {
    setErrorMessage('Finish the expression before =');
    return;
  }

  // Division-by-zero guard: match "/0" or "/ 0" but not "/0.5"
  // (?!\.) ensures a dot does not immediately follow the zero
  // \b ensures we do not match something like "/0x"
  if (/\/\s*0(?!\.)\b/.test(currentExpression)) {
    setErrorMessage('Division by zero');
    return;
  }

  // Allow only digits, operators, dot, and whitespace
  if (!/^[0-9+\-*/.\s]+$/.test(currentExpression)) {
    setErrorMessage('Invalid characters');
    return;
  }

  try {
    // Evaluate in an isolated Function with strict mode (no external identifiers)
    const evaluationResult = Function(`"use strict"; return (${currentExpression})`)();

    // Ensure the result is a finite number
    if (!Number.isFinite(evaluationResult)) {
      setErrorMessage('Result is not finite');
      return;
    }

    // Display the result and set it as the new expression
    currentExpression = String(evaluationResult);
    renderExpressionToScreen();
  } catch {
    // If parsing/evaluation fails (e.g., malformed input), show a generic error
    setErrorMessage('Malformed expression');
  }
}

// ================================
// KEYBOARD SUPPORT
// ================================

/**
 * Hardware keyboard support:
 * - digits and basic operators are routed to the input handler
 * - Enter or "=" triggers evaluation
 * - Backspace deletes the last character
 * - "c" or "C" clears the expression
 */
window.addEventListener('keydown', (keyboardEvent) => {
  const pressedKey = keyboardEvent.key;

  // a) Digits and basic operators
  if ((pressedKey >= '0' && pressedKey <= '9') || '+-*/.'.includes(pressedKey)) {
    handleInputKey(pressedKey);
    return;
  }

  // b) Evaluate
  if (pressedKey === 'Enter' || pressedKey === '=') {
    handleInputKey('=');
    return;
  }

  // c) Backspace deletes the last character
  if (pressedKey === 'Backspace') {
    handleInputKey('←');
    return;
  }

  // d) Clear on "c" or "C"
  if (pressedKey.toLowerCase() === 'c') {
    handleInputKey('C');
    return;
  }
});

// ================================
// INITIAL RENDER
// ================================

// Render the initial state so the user sees "0" before typing anything
renderExpressionToScreen();
