// Base exam data (English - fallback)
const baseExamData = {
  exams: [
    { id: 'jee', name: 'JEE Main & Advanced', icon: '⚛️' },
    { id: 'neet', name: 'NEET', icon: '🩺' },
    { id: 'cat', name: 'CAT', icon: '📊' },
    { id: 'gate', name: 'GATE', icon: '⚙️' },
    { id: 'upsc', name: 'UPSC Civil Services', icon: '🇮🇳' },
    { id: 'ssc', name: 'SSC (CGL, CHSL)', icon: '🏛️' },
    { id: 'banking', name: 'Banking Exams (IBPS, SBI)', icon: '🏦' },
    { id: 'railway', name: 'Railway Exams (RRB)', icon: '🚂' },
    { id: 'state_psc', name: 'State PSC', icon: '🏛️' },
    { id: 'nda', name: 'NDA & CDS', icon: '🎖️' },
    { id: 'clat', name: 'CLAT', icon: '⚖️' },
    { id: 'cuet', name: 'CUET', icon: '🎓' },
    { id: 'agriculture', name: 'Agriculture Exams (ICAR)', icon: '🌾' },
    { id: 'police', name: 'Police & Defence', icon: '👮' },
    { id: 'teacher', name: 'Teaching Exams (CTET, TET)', icon: '👨‍🏫' },
    { id: 'insurance', name: 'Insurance Exams (LIC, NICL)', icon: '🛡️' },
    { id: 'class12', name: 'Class 12', icon: '🎓' },
    { id: 'class11', name: 'Class 11', icon: '📚' },
    { id: 'class10', name: 'Class 10', icon: '📖' },
    { id: 'ctet', name: 'CTET', icon: '👨‍🏫' },
    { id: 'stet', name: 'STET', icon: '👩‍🏫' },
    { id: 'bpsc_tre', name: 'BPSC TRE 4.0', icon: '📋' },
  ],
  
  subjects: {
    jee: [
      { id: 'physics', name: 'Physics', icon: '⚡' },
      { id: 'chemistry', name: 'Chemistry', icon: '🧪' },
      { id: 'mathematics', name: 'Mathematics', icon: '➕' },
    ],
    neet: [
      { id: 'physics', name: 'Physics', icon: '⚡' },
      { id: 'chemistry', name: 'Chemistry', icon: '🧪' },
      { id: 'biology', name: 'Biology', icon: '🧬' },
    ],
    cat: [
      { id: 'quant', name: 'Quantitative Aptitude', icon: '🔢' },
      { id: 'verbal', name: 'Verbal Ability', icon: '📝' },
      { id: 'logical', name: 'Logical Reasoning', icon: '🤔' },
      { id: 'data_interpretation', name: 'Data Interpretation', icon: '📈' },
    ],
    gate: [
      { id: 'cs', name: 'Computer Science', icon: '💻' },
      { id: 'ee', name: 'Electrical Engineering', icon: '⚡' },
      { id: 'me', name: 'Mechanical Engineering', icon: '⚙️' },
      { id: 'ce', name: 'Civil Engineering', icon: '🏗️' },
    ],
    ssc: [
      { id: 'reasoning', name: 'General Intelligence', icon: '🧠' },
      { id: 'english', name: 'English Language', icon: '🗣️' },
      { id: 'quant', name: 'Quantitative Aptitude', icon: '🔢' },
      { id: 'gk', name: 'General Knowledge', icon: '🌍' },
    ],
    banking: [
      { id: 'reasoning', name: 'Reasoning Ability', icon: '🧠' },
      { id: 'english', name: 'English Language', icon: '🗣️' },
      { id: 'quant', name: 'Quantitative Aptitude', icon: '🔢' },
      { id: 'banking_awareness', name: 'Banking Awareness', icon: '🏦' },
    ],
    upsc: [
      { id: 'history', name: 'History', icon: '🏺' },
      { id: 'geography', name: 'Geography', icon: '🗺️' },
      { id: 'polity', name: 'Indian Polity', icon: '⚖️' },
      { id: 'economics', name: 'Economics', icon: '💰' },
      { id: 'science', name: 'Science & Technology', icon: '🔬' },
      { id: 'environment', name: 'Environment & Ecology', icon: '🌱' },
      { id: 'current_affairs', name: 'Current Affairs', icon: '📰' },
    ],
    railway: [
      { id: 'reasoning', name: 'General Intelligence', icon: '🧠' },
      { id: 'mathematics', name: 'Mathematics', icon: '🔢' },
      { id: 'gk', name: 'General Awareness', icon: '🌍' },
      { id: 'technical', name: 'Technical Ability', icon: '⚙️' },
    ],
    state_psc: [
      { id: 'aptitude', name: 'General Aptitude', icon: '🎯' },
      { id: 'gk', name: 'General Knowledge', icon: '🌍' },
      { id: 'reasoning', name: 'Reasoning', icon: '🧠' },
      { id: 'hindi', name: 'Hindi Language', icon: '🇮🇳' },
      { id: 'english', name: 'English Language', icon: '🗣️' },
    ],
    nda: [
      { id: 'mathematics', name: 'Mathematics', icon: '➕' },
      { id: 'gk', name: 'General Knowledge', icon: '🌍' },
      { id: 'physics', name: 'Physics', icon: '⚡' },
      { id: 'chemistry', name: 'Chemistry', icon: '🧪' },
      { id: 'history', name: 'History', icon: '🏺' },
      { id: 'geography', name: 'Geography', icon: '🗺️' },
      { id: 'current_affairs', name: 'Current Affairs', icon: '📰' },
    ],
    clat: [
      { id: 'english', name: 'English Language', icon: '📝' },
      { id: 'gk', name: 'General Knowledge', icon: '🌍' },
      { id: 'legal', name: 'Legal Reasoning', icon: '⚖️' },
      { id: 'logical', name: 'Logical Reasoning', icon: '🤔' },
      { id: 'quant', name: 'Quantitative Techniques', icon: '🔢' },
    ],
    cuet: [
      { id: 'english', name: 'English', icon: '📖' },
      { id: 'hindi', name: 'Hindi', icon: '🇮🇳' },
      { id: 'mathematics', name: 'Mathematics', icon: '➕' },
      { id: 'physics', name: 'Physics', icon: '⚡' },
      { id: 'chemistry', name: 'Chemistry', icon: '🧪' },
      { id: 'biology', name: 'Biology', icon: '🧬' },
      { id: 'economics', name: 'Economics', icon: '💰' },
      { id: 'computer', name: 'Computer Science', icon: '💻' },
    ],
    agriculture: [
      { id: 'agronomy', name: 'Agronomy', icon: '🌾' },
      { id: 'horticulture', name: 'Horticulture', icon: '🌻' },
      { id: 'animal_science', name: 'Animal Husbandry', icon: '🐄' },
      { id: 'soil_science', name: 'Soil Science', icon: '🪨' },
      { id: 'plant_pathology', name: 'Plant Pathology', icon: '🦠' },
      { id: 'agriculture_economics', name: 'Agricultural Economics', icon: '💰' },
      { id: 'agriculture_engineering', name: 'Agricultural Engineering', icon: '⚙️' },
    ],
    police: [
      { id: 'reasoning', name: 'Reasoning', icon: '🧠' },
      { id: 'gk', name: 'General Knowledge', icon: '🌍' },
      { id: 'hindi', name: 'Hindi', icon: '🇮🇳' },
      { id: 'mathematics', name: 'Mathematics', icon: '🔢' },
      { id: 'physical', name: 'Physical Fitness', icon: '💪' },
    ],
    teacher: [
      { id: 'child_development', name: 'Child Development & Pedagogy', icon: '👶' },
      { id: 'mathematics', name: 'Mathematics', icon: '➕' },
      { id: 'science', name: 'Science', icon: '🔬' },
      { id: 'social_science', name: 'Social Science', icon: '🌍' },
      { id: 'english', name: 'English Language', icon: '📝' },
      { id: 'hindi', name: 'Hindi Language', icon: '🇮🇳' },
      { id: 'environmental', name: 'Environmental Studies', icon: '🌱' },
    ],
    insurance: [
      { id: 'reasoning', name: 'Reasoning Ability', icon: '🧠' },
      { id: 'english', name: 'English Language', icon: '🗣️' },
      { id: 'quant', name: 'Quantitative Aptitude', icon: '🔢' },
      { id: 'insurance_awareness', name: 'Insurance Awareness', icon: '🛡️' },
      { id: 'financial_awareness', name: 'Financial Awareness', icon: '💵' },
    ],
    class12: [
      { id: 'physics', name: 'Physics', icon: '⚡' },
      { id: 'chemistry', name: 'Chemistry', icon: '🧪' },
      { id: 'mathematics', name: 'Mathematics', icon: '➕' },
      { id: 'biology', name: 'Biology', icon: '🧬' },
      { id: 'english', name: 'English', icon: '📖' },
    ],
    class11: [
      { id: 'physics', name: 'Physics', icon: '⚡' },
      { id: 'chemistry', name: 'Chemistry', icon: '🧪' },
      { id: 'mathematics', name: 'Mathematics', icon: '➕' },
      { id: 'biology', name: 'Biology', icon: '🧬' },
      { id: 'english', name: 'English', icon: '📖' },
    ],
    class10: [
      { id: 'mathematics', name: 'Mathematics', icon: '➕' },
      { id: 'science', name: 'Science', icon: '🔬' },
      { id: 'social_science', name: 'Social Science', icon: '🌍' },
      { id: 'english', name: 'English', icon: '📖' },
      { id: 'hindi', name: 'Hindi', icon: '🇮🇳' },
    ],
    ctet: [
      { id: 'child_development', name: 'Child Development & Pedagogy', icon: '👶' },
      { id: 'mathematics', name: 'Mathematics', icon: '➕' },
      { id: 'science', name: 'Science', icon: '🔬' },
      { id: 'social_science', name: 'Social Science', icon: '🌍' },
      { id: 'english', name: 'English Language', icon: '📝' },
      { id: 'hindi', name: 'Hindi Language', icon: '🇮🇳' },
      { id: 'environmental', name: 'Environmental Studies', icon: '🌱' },
    ],
    stet: [
      { id: 'child_development', name: 'Child Development & Pedagogy', icon: '👶' },
      { id: 'mathematics', name: 'Mathematics', icon: '➕' },
      { id: 'science', name: 'Science', icon: '🔬' },
      { id: 'social_science', name: 'Social Science', icon: '🌍' },
      { id: 'english', name: 'English Language', icon: '📝' },
      { id: 'hindi', name: 'Hindi Language', icon: '🇮🇳' },
      { id: 'environmental', name: 'Environmental Studies', icon: '🌱' },
      { id: 'teaching_methods', name: 'Teaching Methods/Teaching Arts', icon: '🎨' },
    ],
    bpsc_tre: [
      { id: 'child_development', name: 'Child Development & Pedagogy', icon: '👶' },
      { id: 'mathematics', name: 'Mathematics', icon: '➕' },
      { id: 'science', name: 'Science', icon: '🔬' },
      { id: 'social_science', name: 'Social Science', icon: '🌍' },
      { id: 'english', name: 'English Language', icon: '📝' },
      { id: 'hindi', name: 'Hindi Language', icon: '🇮🇳' },
      { id: 'environmental', name: 'Environmental Studies', icon: '🌱' },
      { id: 'general_studies', name: 'General Studies', icon: '📚' },
      { id: 'teaching_methods', name: 'Teaching Methods/Teaching Arts', icon: '🎨' },
    ],
  },
  
  topics: {
    physics: [
      { id: 'mechanics', name: 'Mechanics' },
      { id: 'thermodynamics', name: 'Thermodynamics' },
      { id: 'waves', name: 'Waves & Oscillations' },
      { id: 'electricity', name: 'Electricity & Magnetism' },
      { id: 'optics', name: 'Optics' },
      { id: 'modern_physics', name: 'Modern Physics' },
    ],
    chemistry: [
      { id: 'organic', name: 'Organic Chemistry' },
      { id: 'inorganic', name: 'Inorganic Chemistry' },
      { id: 'physical', name: 'Physical Chemistry' },
      { id: 'coordination', name: 'Coordination Compounds' },
      { id: 'biomolecules', name: 'Biomolecules' },
    ],
    mathematics: [
      { id: 'algebra', name: 'Algebra' },
      { id: 'calculus', name: 'Calculus' },
      { id: 'geometry', name: 'Coordinate Geometry' },
      { id: 'trigonometry', name: 'Trigonometry' },
      { id: 'statistics', name: 'Statistics & Probability' },
      { id: 'vectors', name: 'Vectors' },
    ],
    biology: [
      { id: 'cell_biology', name: 'Cell Biology' },
      { id: 'genetics', name: 'Genetics' },
      { id: 'ecology', name: 'Ecology' },
      { id: 'human_physiology', name: 'Human Physiology' },
      { id: 'plant_physiology', name: 'Plant Physiology' },
      { id: 'reproduction', name: 'Reproduction' },
    ],
    reasoning: [
      { id: 'verbal', name: 'Verbal Reasoning' },
      { id: 'non_verbal', name: 'Non-Verbal Reasoning' },
      { id: 'analogies', name: 'Analogies' },
      { id: 'coding_decoding', name: 'Coding & Decoding' },
      { id: 'puzzles', name: 'Puzzles & Seating Arrangement' },
      { id: 'blood_relations', name: 'Blood Relations' },
      { id: 'syllogism', name: 'Syllogism' },
    ],
    english: [
      { id: 'grammar', name: 'Grammar' },
      { id: 'vocabulary', name: 'Vocabulary' },
      { id: 'comprehension', name: 'Reading Comprehension' },
      { id: 'sentence_correction', name: 'Sentence Correction' },
      { id: 'para_jumbles', name: 'Para Jumbles' },
      { id: 'cloze_test', name: 'Cloze Test' },
    ],
    quant: [
      { id: 'arithmetic', name: 'Arithmetic' },
      { id: 'data_interpretation', name: 'Data Interpretation' },
      { id: 'simplification', name: 'Simplification' },
      { id: 'profit_loss', name: 'Profit & Loss' },
      { id: 'time_work', name: 'Time & Work' },
      { id: 'percentage', name: 'Percentage' },
      { id: 'ratio_proportion', name: 'Ratio & Proportion' },
    ],
    gk: [
      { id: 'indian_history', name: 'Indian History' },
      { id: 'geography', name: 'Geography' },
      { id: 'polity', name: 'Indian Polity' },
      { id: 'economics', name: 'Economics' },
      { id: 'science', name: 'General Science' },
      { id: 'current_affairs', name: 'Current Affairs' },
      { id: 'static_gk', name: 'Static GK' },
    ],
    history: [
      { id: 'ancient', name: 'Ancient India' },
      { id: 'medieval', name: 'Medieval India' },
      { id: 'modern', name: 'Modern India' },
      { id: 'world_history', name: 'World History' },
      { id: 'freedom_struggle', name: 'Freedom Struggle' },
    ],
    geography: [
      { id: 'physical', name: 'Physical Geography' },
      { id: 'indian', name: 'Indian Geography' },
      { id: 'world', name: 'World Geography' },
      { id: 'economic', name: 'Economic Geography' },
      { id: 'climate', name: 'Climate & Environment' },
    ],
    polity: [
      { id: 'constitution', name: 'Constitution of India' },
      { id: 'fundamental_rights', name: 'Fundamental Rights & Duties' },
      { id: 'parliament', name: 'Parliament & State Legislature' },
      { id: 'judiciary', name: 'Judiciary' },
      { id: 'local_govt', name: 'Local Government' },
      { id: 'constitutional_bodies', name: 'Constitutional Bodies' },
    ],
    economics: [
      { id: 'indian_economy', name: 'Indian Economy' },
      { id: 'microeconomics', name: 'Microeconomics' },
      { id: 'macroeconomics', name: 'Macroeconomics' },
      { id: 'banking', name: 'Banking & Finance' },
      { id: 'budget', name: 'Budget & Planning' },
      { id: 'economic_reforms', name: 'Economic Reforms' },
    ],
    agronomy: [
      { id: 'crop_production', name: 'Crop Production' },
      { id: 'irrigation', name: 'Irrigation & Water Management' },
      { id: 'pest_management', name: 'Pest Management' },
      { id: 'fertilizers', name: 'Fertilizers & Manures' },
      { id: 'crop_diseases', name: 'Crop Diseases' },
    ],
    legal: [
      { id: 'constitutional_law', name: 'Constitutional Law' },
      { id: 'criminal_law', name: 'Criminal Law' },
      { id: 'contract_law', name: 'Contract Law' },
      { id: 'torts', name: 'Law of Torts' },
      { id: 'ipc', name: 'Indian Penal Code' },
    ],
    child_development: [
      { id: 'learning_theories', name: 'Learning Theories' },
      { id: 'child_psychology', name: 'Child Psychology' },
      { id: 'inclusive_education', name: 'Inclusive Education' },
      { id: 'assessment', name: 'Assessment & Evaluation' },
      { id: 'teaching_methods', name: 'Teaching Methods' },
    ],
    teaching_methods: [
      { id: 'pedagogy', name: 'Pedagogy' },
      { id: 'instructional_design', name: 'Instructional Design' },
      { id: 'classroom_management', name: 'Classroom Management' },
      { id: 'teaching_techniques', name: 'Teaching Techniques' },
      { id: 'learning_activities', name: 'Learning Activities' },
      { id: 'evaluation_methods', name: 'Evaluation Methods' },
      { id: 'educational_technology', name: 'Educational Technology' },
    ],
  },
  
  languages: [
    { id: 'english', name: 'English', flag: '🇺🇸' },
    { id: 'hindi', name: 'हिंदी', flag: '🇮🇳' },
    { id: 'urdu', name: 'اردو', flag: '🇵🇰' },
    { id: 'tamil', name: 'தமிழ்', flag: '🟥' },
    { id: 'telugu', name: 'తెలుగు', flag: '🟨' },
    { id: 'bengali', name: 'বাংলা', flag: '🟢' },
    { id: 'marathi', name: 'मराठी', flag: '🟠' },
    { id: 'gujarati', name: 'ગુજરાતી', flag: '🔵' },
  ],
  
  timeOptions: [
    { id: '5min', name: '5 Minutes', value: 5, description: 'Quick Practice' },
    { id: '10min', name: '10 Minutes', value: 10, description: 'Short Quiz' },
    { id: '15min', name: '15 Minutes', value: 15, description: 'Medium Quiz' },
    { id: '30min', name: '30 Minutes', value: 30, description: 'Long Quiz' },
    { id: '45min', name: '45 Minutes', value: 45, description: 'Practice Test' },
    { id: '60min', name: '1 Hour', value: 60, description: 'Full Test' },
    { id: '90min', name: '1.5 Hours', value: 90, description: 'Extended Test' },
    { id: '120min', name: '2 Hours', value: 120, description: 'Complete Exam' },
    { id: '180min', name: '3 Hours', value: 180, description: 'Full Exam' },
  ],
};

// Export base data for backward compatibility
export const examData = baseExamData;

/**
 * Get translated exam data using i18n translation function
 * @param {Function} t - Translation function from useTranslation hook
 * @returns {Object} Translated exam data
 */
export const getTranslatedExamData = (t) => {
  if (!t) return baseExamData;
  
  return {
    exams: baseExamData.exams.map(exam => ({
      ...exam,
      name: t(`examData.exams.${exam.id}`, { defaultValue: exam.name })
    })),
    subjects: Object.keys(baseExamData.subjects).reduce((acc, examId) => {
      acc[examId] = baseExamData.subjects[examId].map(subject => ({
        ...subject,
        name: t(`examData.subjects.${subject.id}`, { defaultValue: subject.name })
      }));
      return acc;
    }, {}),
    topics: Object.keys(baseExamData.topics).reduce((acc, topicId) => {
      acc[topicId] = baseExamData.topics[topicId].map(topic => ({
        ...topic,
        name: t(`examData.topics.${topic.id}`, { defaultValue: topic.name })
      }));
      return acc;
    }, {}),
    languages: baseExamData.languages.map(lang => ({
      ...lang,
      name: t(`examData.languages.${lang.id}`, { defaultValue: lang.name })
    })),
    timeOptions: baseExamData.timeOptions.map(time => ({
      ...time,
      name: t(`examData.timeOptions.${time.id}.name`, { defaultValue: time.name }),
      description: t(`examData.timeOptions.${time.id}.description`, { defaultValue: time.description })
    })),
  };
};

export default examData; 