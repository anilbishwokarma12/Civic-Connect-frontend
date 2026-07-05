// ─────────────────────────────────────────────────────────────────
// AI Utils — Mock ML Model for Civic Connect
// When backend ML is ready, replace runMLModel() with real API call
// e.g: POST /api/ai/analyze-image  →  { category, title, priority, confidence }
// ─────────────────────────────────────────────────────────────────

const CATEGORY_MAP = [
  {
    category: 'roads',
    icon: '🛣️',
    label: 'Roads & Infrastructure',
    title: 'Road Damage / Pothole Detected',
    keywords: ['road', 'pothole', 'crack', 'pavement', 'asphalt', 'street', 'highway']
  },
  {
    category: 'water',
    icon: '💧',
    label: 'Water Supply',
    title: 'Water Supply Issue Detected',
    keywords: ['water', 'pipe', 'leak', 'flood', 'supply', 'tap', 'drainage', 'sewage']
  },
  {
    category: 'electricity',
    icon: '⚡',
    label: 'Electricity',
    title: 'Electrical Fault Detected',
    keywords: ['electric', 'power', 'wire', 'transformer', 'outage', 'blackout', 'voltage']
  },
  {
    category: 'streetlights',
    icon: '💡',
    label: 'Street Lights',
    title: 'Street Light Malfunction Detected',
    keywords: ['light', 'lamp', 'streetlight', 'pole', 'dark', 'bulb', 'illumination']
  },
  {
    category: 'sanitation',
    icon: '🗑️',
    label: 'Sanitation & Waste',
    title: 'Waste Management Issue Detected',
    keywords: ['garbage', 'waste', 'trash', 'dump', 'litter', 'rubbish', 'bin', 'smell', 'sewage']
  },
  {
    category: 'drainage',
    icon: '🌊',
    label: 'Drainage',
    title: 'Drainage Blockage Detected',
    keywords: ['drain', 'sewer', 'overflow', 'waterlogging', 'clog', 'blocked', 'stagnant']
  },
  {
    category: 'parks',
    icon: '🌳',
    label: 'Parks & Recreation',
    title: 'Park Maintenance Issue Detected',
    keywords: ['park', 'garden', 'tree', 'bench', 'playground', 'grass', 'recreation']
  },
  {
    category: 'noise',
    icon: '🔊',
    label: 'Noise Pollution',
    title: 'Noise Pollution Issue Detected',
    keywords: ['noise', 'sound', 'loud', 'music', 'construction', 'disturbance']
  },
  {
    category: 'animals',
    icon: '🐕',
    label: 'Stray Animals',
    title: 'Stray Animal Issue Detected',
    keywords: ['dog', 'animal', 'stray', 'cow', 'cattle', 'monkey', 'bite']
  },
  {
    category: 'other',
    icon: '📋',
    label: 'Other',
    title: 'Civic Issue Detected',
    keywords: []
  }
]

// ── Detect category from text keywords ───────────────────────────
const detectCategoryFromText = (text) => {
  if (!text) return CATEGORY_MAP[CATEGORY_MAP.length - 1]
  const lower = text.toLowerCase()
  for (const cat of CATEGORY_MAP.slice(0, -1)) {
    if (cat.keywords.some(k => lower.includes(k))) return cat
  }
  return CATEGORY_MAP[CATEGORY_MAP.length - 1]
}

// ── Detect priority from text ─────────────────────────────────────
const detectPriorityFromText = (text) => {
  if (!text) return 'medium'
  const lower = text.toLowerCase()
  if (lower.match(/emergency|urgent|danger|fire|flood|electrocut|death|injur|critical/))
    return 'emergency'
  if (lower.match(/severe|major|broken|burst|overflow|collapse|serious/))
    return 'high'
  if (lower.match(/minor|small|little|slight|occasional/))
    return 'low'
  return 'medium'
}

// ─────────────────────────────────────────────────────────────────
export const AI_MOCK = {

  // ── Main image analysis (called on image upload in SubmitComplaint) ──
  // In production: POST /api/ai/analyze-image with multipart/form-data
  analyzeImage: async (imageFile) => {
    await new Promise(r => setTimeout(r, 2000))

    // Simulate ML model picking a category based on image
    // Real model: CNN/ResNet classifying the image
    const validCategories = CATEGORY_MAP.slice(0, -1) // exclude 'other'
    const picked = validCategories[Math.floor(Math.random() * validCategories.length)]
    const confidence = parseFloat((0.72 + Math.random() * 0.25).toFixed(2))
    const roll = Math.random()
    const priority = roll > 0.85 ? 'emergency'
                   : roll > 0.65 ? 'high'
                   : roll > 0.35 ? 'medium'
                   : 'low'

    return {
      category:      picked.category,
      categoryIcon:  picked.icon,
      categoryLabel: picked.label,
      title:         picked.title,
      priority,
      confidence,
      imageValid:    true,
      isDuplicate:   Math.random() < 0.1,
      keywords:      picked.keywords.slice(0, 3)
    }
  },

  // ── Text-based analysis (legacy / fallback) ───────────────────────
  // Used when no image is available — analyzes description text
  analyzeComplaint: async (description, imageFile) => {
    await new Promise(r => setTimeout(r, 1500))

    if (!description || !description.trim()) {
      return {
        category:   'other',
        priority:   'medium',
        confidence: 0.5,
        keywords:   []
      }
    }

    const detected  = detectCategoryFromText(description)
    const priority  = detectPriorityFromText(description)
    const confidence = detected.category !== 'other'
      ? parseFloat((0.75 + Math.random() * 0.2).toFixed(2))
      : parseFloat((0.40 + Math.random() * 0.2).toFixed(2))

    return {
      category:   detected.category,
      priority,
      confidence,
      keywords:   description
        .split(/\s+/)
        .filter(w => w.length > 4)
        .slice(0, 5)
    }
  },

  // ── Image validation ──────────────────────────────────────────────
  // Checks if uploaded file is a valid image of a civic issue
  // Real model: binary classifier (valid civic image / not)
  validateImage: async (file) => {
    await new Promise(r => setTimeout(r, 1000))

    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic']
    const maxSize    = 10 * 1024 * 1024 // 10MB

    const typeValid = validTypes.includes(file?.type)
    const sizeValid = (file?.size || 0) < maxSize
    const isValid   = typeValid && sizeValid

    return {
      isValid,
      confidence: isValid
        ? parseFloat((0.82 + Math.random() * 0.16).toFixed(2))
        : parseFloat((0.05 + Math.random() * 0.15).toFixed(2)),
      message: !typeValid
        ? 'Unsupported file type. Use JPEG, PNG, or WebP.'
        : !sizeValid
        ? 'File too large. Maximum size is 10MB.'
        : 'Image appears to show a valid civic issue'
    }
  },

  // ── Duplicate detection ───────────────────────────────────────────
  // Checks if a similar complaint exists nearby
  // Real model: embedding similarity search on complaint descriptions
  detectDuplicates: async (description, location) => {
    await new Promise(r => setTimeout(r, 800))

    const isDuplicate = Math.random() < 0.12
    return {
      isDuplicate,
      similarity:       isDuplicate
        ? parseFloat((0.65 + Math.random() * 0.25).toFixed(2))
        : parseFloat((Math.random() * 0.3).toFixed(2)),
      similarComplaint: isDuplicate
        ? { id: 'CC-' + Math.random().toString(36).substr(2, 6).toUpperCase(), title: 'Similar complaint reported nearby' }
        : null
    }
  },

  // ── Priority prediction from text ─────────────────────────────────
  // Standalone priority predictor
  predictPriority: async (description) => {
    await new Promise(r => setTimeout(r, 600))
    const priority   = detectPriorityFromText(description)
    const confidence = parseFloat((0.70 + Math.random() * 0.25).toFixed(2))
    return { priority, confidence }
  },

  // ── Full pipeline (image + text together) ─────────────────────────
  // Used when both image and description are available
  analyzeFull: async (description, imageFile) => {
    await new Promise(r => setTimeout(r, 2500))

    const fromImage = imageFile ? await AI_MOCK.analyzeImage(imageFile) : null
    const fromText  = description ? await AI_MOCK.analyzeComplaint(description) : null

    // Image analysis takes priority if confidence is high
    if (fromImage && fromImage.confidence > 0.75) {
      return {
        ...fromImage,
        source: 'image',
        textKeywords: fromText?.keywords || []
      }
    }

    // Fall back to text analysis
    if (fromText) {
      const cat = CATEGORY_MAP.find(c => c.category === fromText.category) || CATEGORY_MAP[CATEGORY_MAP.length - 1]
      return {
        category:      fromText.category,
        categoryIcon:  cat.icon,
        categoryLabel: cat.label,
        title:         cat.title,
        priority:      fromText.priority,
        confidence:    fromText.confidence,
        imageValid:    !!imageFile,
        isDuplicate:   false,
        source:        'text',
        keywords:      fromText.keywords
      }
    }

    return null
  }
}

// ── Helper: get category display info by value ────────────────────
export const getCategoryInfo = (categoryValue) => {
  return CATEGORY_MAP.find(c => c.category === categoryValue)
    || CATEGORY_MAP[CATEGORY_MAP.length - 1]
}

// ── Helper: get all categories for dropdowns ──────────────────────
export const getAllCategories = () => CATEGORY_MAP

export default AI_MOCK