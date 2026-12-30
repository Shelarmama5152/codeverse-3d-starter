import { readings } from './reading';

export const labReading = readings([
 ['calculator','A calculator combines parsing, branching and error handling in one small program.',[
 ['Operands and operator','The two operands hold integer values. The operator selects the calculation. Keep these separate so the same method can evaluate several operations.'],
 ['Calculation and errors','Each switch case returns one result. Test zero before division and remember Java truncates an integer quotient toward zero.']],
 'Trace 12 / 0 and -7 / 2. Which paths do they take?', 'Read operands, select one operation, and handle invalid divisors.'],
 ['marks','One loop can compute multiple statistics while reading each mark once.',[
 ['Running totals','Add each score to sum. Track best separately by comparing the current mark with the best known mark. A starting maximum of zero works here because marks are nonnegative.'],
 ['Mean','Divide the sum by the number of values using double arithmetic. Check for an empty array before generalizing the example.']],
 'Trace the accumulator after each score and explain why casting the sum comes before division.', 'Track total and maximum independently, then divide by a nonzero count.'],
 ['student','A small model class groups related data and makes reporting reusable.',[
 ['State and construction','Student keeps name and marks in private fields. Its constructor writes sensible initial state. The this qualifier selects the object field instead of the parameter.'],
 ['Reporting','Call report on a specific Student instance to format its own fields. Construct another instance to represent another student.']],
 'Explain what belongs to each instance and what code the instances share.', 'Set fields in a constructor and expose behavior through methods.'],
 ['employee','Polymorphic pay calculations let the same caller work with different employees.',[
 ['Parent data','Employee owns base pay and initializes it in its constructor. Manager delegates initialization through super.'],
 ['Override','Manager extends the parent calculation with a bonus. Calling pay through an Employee reference still invokes the Manager override.']],
 'Explain the difference between pay() and super.pay() inside the override.', 'Delegate setup to the parent and override only the behavior that varies.'],
 ['shape','An interface allows a client to request area without depending on a particular shape.',[
 ['Contract','Shape declares area. Square supplies the formula and stores its side length. A second class can implement a different formula with the same signature.'],
 ['Call','The reference has type Shape so client code can invoke area. The object supplies the actual implementation.']],
 'Write a Rectangle implementation and explain why area must be public.', 'Define behavior in an interface and supply each formula in its own class.'],
 ['swing-calculator','This lab ties together GUI input, an event callback and ordinary calculator logic.',[
 ['Controls','Text fields collect operand strings and a combo box limits the operator to known choices. A button triggers calculation and a label displays the result.'],
 ['Handler','Parse both values inside the listener and catch invalid numeric input. Pass validated arguments to calc, which checks for division by zero and returns a displayable result.']],
 'Predict the interface response for abc and for dividing by zero.', 'Read controls on the action, handle input errors, then display the calculated result.'],
]);
