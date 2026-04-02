export type Question = {
  id: number;
  question: string;
  options: [string, string, string, string];
  correct: 0 | 1 | 2 | 3;
  category: string;
};

export const ALL_QUESTIONS: Question[] = [
  {
    id: 1,
    question: 'In which city is AzamPay headquartered?',
    options: ['Arusha', 'Mwanza', 'Dar es Salaam', 'Dodoma'],
    correct: 2,
    category: 'AzamPesa',
  },
  {
    id: 2,
    question: "What is Tanzania's official currency?",
    options: ['Kenyan Shilling', 'Tanzanian Shilling', 'Ugandan Shilling', 'Rwandan Franc'],
    correct: 1,
    category: 'Finance',
  },
  {
    id: 3,
    question: 'Mount Kilimanjaro is the tallest mountain in Africa. Approximately how tall is it?',
    options: ['4,895 m', '5,895 m', '6,895 m', '3,895 m'],
    correct: 1,
    category: 'Tanzania',
  },
  {
    id: 4,
    question: 'Which lake forms the western border of Tanzania?',
    options: ['Lake Victoria', 'Lake Malawi', 'Lake Tanganyika', 'Lake Rukwa'],
    correct: 2,
    category: 'Tanzania',
  },
  {
    id: 5,
    question: 'What does "M-Pesa" mean in Swahili?',
    options: ['My Money', 'Mobile Money', 'Send Money', 'Mobile Payment'],
    correct: 1,
    category: 'Finance',
  },
  {
    id: 6,
    question: 'What is the capital city of Tanzania?',
    options: ['Dar es Salaam', 'Zanzibar', 'Arusha', 'Dodoma'],
    correct: 3,
    category: 'Tanzania',
  },
  {
    id: 7,
    question: 'AzamPesa is primarily a service for which type of transactions?',
    options: ['Stock trading', 'Mobile money & payments', 'Crypto exchange', 'International wire transfers'],
    correct: 1,
    category: 'AzamPesa',
  },
  {
    id: 8,
    question: "Which is Africa's largest lake by surface area?",
    options: ['Lake Tanganyika', 'Lake Malawi', 'Lake Victoria', 'Lake Chad'],
    correct: 2,
    category: 'Tanzania',
  },
  {
    id: 9,
    question: 'What year did Tanzania gain independence?',
    options: ['1958', '1961', '1964', '1967'],
    correct: 1,
    category: 'Tanzania',
  },
  {
    id: 10,
    question: 'Which feature allows AzamPesa users to save money together?',
    options: ['Group Savings', 'Family Fund', 'Community Pot', 'Shared Wallet'],
    correct: 0,
    category: 'AzamPesa',
  },
  {
    id: 11,
    question: 'What is a common annual interest rate for a savings account in Tanzania?',
    options: ['0.5%', '2–8%', '15–20%', '30%'],
    correct: 1,
    category: 'Finance',
  },
  {
    id: 12,
    question: 'The Swahili word "pesa" means:',
    options: ['Phone', 'Money', 'Transfer', 'Fast'],
    correct: 1,
    category: 'Tanzania',
  },
  {
    id: 13,
    question: 'Which island is part of Tanzania and famous for its spices?',
    options: ['Pemba', 'Mafia', 'Zanzibar', 'All of the above'],
    correct: 3,
    category: 'Tanzania',
  },
  {
    id: 14,
    question: 'What does "KYC" stand for in financial services?',
    options: ['Keep Your Cash', 'Know Your Customer', 'Key Yield Calculator', 'Key Your Code'],
    correct: 1,
    category: 'Finance',
  },
  {
    id: 15,
    question: 'Which Tanzanian national park is famous for the Great Migration?',
    options: ['Ruaha', 'Mikumi', 'Serengeti', 'Tarangire'],
    correct: 2,
    category: 'Tanzania',
  },
  {
    id: 16,
    question: 'What does "PIN" stand for in mobile banking?',
    options: ['Personal Identification Number', 'Private Internet Node', 'Payment Input Network', 'Protected Identity Notation'],
    correct: 0,
    category: 'Finance',
  },
  {
    id: 17,
    question: 'Which ocean borders Tanzania to the east?',
    options: ['Atlantic Ocean', 'Pacific Ocean', 'Indian Ocean', 'Arctic Ocean'],
    correct: 2,
    category: 'Tanzania',
  },
  {
    id: 18,
    question: 'What is inflation?',
    options: ['A decrease in prices over time', 'An increase in the general price level over time', 'A fixed exchange rate', 'Government borrowing'],
    correct: 1,
    category: 'Finance',
  },
  {
    id: 19,
    question: 'What currency code is used for Tanzanian Shilling?',
    options: ['TZS', 'TSH', 'TAN', 'SHT'],
    correct: 0,
    category: 'Finance',
  },
  {
    id: 20,
    question: 'Dodoma became the official capital of Tanzania in which decade?',
    options: ['1970s', '1980s', '1990s', '2000s'],
    correct: 0,
    category: 'Tanzania',
  },
];

export function pickRandomQuestions(count = 5): Question[] {
  const shuffled = [...ALL_QUESTIONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export const POINTS_PER_CORRECT = 100;
export const PERFECT_SCORE_BONUS = 50;
