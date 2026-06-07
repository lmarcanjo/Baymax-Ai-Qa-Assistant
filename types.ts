export enum Sender {
  User = 'user',
  Baymax = 'baymax',
}

export interface Attachment {
  file?: File;
  previewUrl: string; // Can be an object URL (transient) or data URL (persistent)
  name: string;
  type: string;
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  attachments?: Attachment[];
}

// New types for structured test cases
export interface TestCaseStep {
  id: number;
  action: string;
  expectedResult: string;
}

export interface TestCase {
  id: number;
  title: string;
  objective: string;
  precondition: string;
  steps: TestCaseStep[];
}
