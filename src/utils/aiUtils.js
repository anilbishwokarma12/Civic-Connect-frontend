export const AI_MOCK = {
  analyzeComplaint: async (description, imageFile) => {
    await new Promise(r => setTimeout(r, 1500))
    const keywords = description.toLowerCase()
    let category = 'other', priority = 'medium', confidence = 0.75

    if (keywords.includes('road') || keywords.includes('pothole') || keywords.includes('crack'))
      { category = 'roads'; confidence = 0.92 }
    else if (keywords.includes('water') || keywords.includes('pipe') || keywords.includes('leak'))
      { category = 'water'; confidence = 0.89 }
    else if (keywords.includes('electric') || keywords.includes('power') || keywords.includes('light'))
      { category = 'electricity'; confidence = 0.87 }
    else if (keywords.includes('garbage') || keywords.includes('waste') || keywords.includes('trash'))
      { category = 'sanitation'; confidence = 0.91 }

    if (keywords.includes('emergency') || keywords.includes('urgent') || keywords.includes('danger'))
      priority = 'emergency'
    else if (keywords.includes('severe') || keywords.includes('major') || keywords.includes('critical'))
      priority = 'high'
    else if (keywords.includes('minor') || keywords.includes('small'))
      priority = 'low'

    return { category, priority, confidence, keywords: description.split(' ').filter(w => w.length > 4).slice(0, 5) }
  },

  validateImage: async (file) => {
    await new Promise(r => setTimeout(r, 1000))
    const validTypes = ['image/jpeg', 'image/png', 'image/webp']
    const isValid = validTypes.includes(file?.type) && file?.size < 10 * 1024 * 1024
    return {
      isValid,
      confidence: isValid ? 0.88 : 0.12,
      message: isValid ? 'Image appears to show a valid civic issue' : 'Invalid image or not related to civic issue'
    }
  },

  detectDuplicates: async (description, location) => {
    await new Promise(r => setTimeout(r, 800))
    return {
      isDuplicate: Math.random() < 0.15,
      similarity: Math.random() * 0.3,
      similarComplaint: null
    }
  }
}