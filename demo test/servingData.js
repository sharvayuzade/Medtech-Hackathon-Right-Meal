/** Demo servings — patient identity + food on the tray right now */

function currentMealSlot() {
  const h = new Date().getHours()
  if (h < 10) return { id: 'breakfast', label: 'Breakfast' }
  if (h < 12) return { id: 'mid_morning', label: 'Mid-morning' }
  if (h < 16) return { id: 'lunch', label: 'Lunch' }
  if (h < 18) return { id: 'evening', label: 'Evening snack' }
  return { id: 'dinner', label: 'Dinner' }
}

const slot = currentMealSlot()

export const DEMO_SERVINGS = [
  {
    id: 'srv-meera',
    patientName: 'Meera Iyer',
    bed: '08',
    ward: 'Ward 4C',
    diagnosis: 'CKD Stage 3',
    mealSlot: slot.label,
    servedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    dietCategory: 'Renal · soft',
    food: [
      { name: 'Soft rice', grams: 120, note: 'Low K+' },
      { name: 'Moong dal (plain)', grams: 80, note: 'No tadka salt' },
      { name: 'Bottle gourd sabzi', grams: 100, note: 'Soft cooked' },
      { name: 'Curd (low-fat)', grams: 50, note: 'Optional' },
    ],
  },
  {
    id: 'srv-ananya',
    patientName: 'Ananya Deshmukh',
    bed: '12',
    ward: 'Ward 2A',
    diagnosis: 'Type 2 Diabetes Mellitus',
    mealSlot: slot.label,
    servedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    dietCategory: 'Diabetic · carb-controlled',
    food: [
      { name: 'Multigrain roti', grams: 40, note: '1 small' },
      { name: 'Palak paneer (light oil)', grams: 100, note: 'No cream' },
      { name: 'Cucumber salad', grams: 80, note: '' },
      { name: 'Buttermilk (unsweetened)', grams: 150, note: 'No sugar' },
    ],
  },
  {
    id: 'srv-rahul',
    patientName: 'Rahul Kapoor',
    bed: '04',
    ward: 'CCU',
    diagnosis: 'ACS / NSTEMI',
    mealSlot: slot.label,
    servedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    dietCategory: 'Cardiac · low sodium',
    food: [
      { name: 'Steamed rice', grams: 100, note: 'No salt' },
      { name: 'Grilled fish', grams: 90, note: 'Lemon, no butter' },
      { name: 'Boiled vegetables', grams: 120, note: 'Carrot + beans' },
      { name: 'Fruit (apple)', grams: 80, note: 'Peeled' },
    ],
  },
  {
    id: 'srv-arjun',
    patientName: 'Arjun Nair',
    bed: '07',
    ward: 'Ward 3A',
    diagnosis: 'Post-appendectomy day 2',
    mealSlot: slot.label,
    servedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    dietCategory: 'Post-op soft',
    food: [
      { name: 'Khichdi (soft)', grams: 150, note: 'Easy chew' },
      { name: 'Clear vegetable soup', grams: 150, note: 'Warm' },
      { name: 'Stewed apple', grams: 80, note: 'No peel' },
    ],
  },
]
