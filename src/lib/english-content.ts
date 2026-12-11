import type { CefrLevel, SkillArea, WritingEntry } from "./english-types";

export interface ExerciseQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  title: string;
  skill: SkillArea;
  minutes: number;
  objective: string;
  activity: string;
  questions: ExerciseQuestion[];
}

export interface LearningUnit {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface LevelCurriculum {
  level: CefrLevel;
  title: string;
  objectives: string[];
  grammar: string[];
  vocabularyTarget: number;
  reading: string;
  listening: string;
  speaking: string;
  writing: string;
  units: LearningUnit[];
}

const question = (
  id: string,
  prompt: string,
  options: string[],
  correctIndex: number,
  explanation: string,
): ExerciseQuestion => ({ id, prompt, options, correctIndex, explanation });

export const CURRICULUM: LevelCurriculum[] = [
  {
    level: "A2",
    title: "Build independent foundations",
    objectives: ["Handle familiar everyday exchanges", "Describe past events and future plans", "Write connected sentences about daily life"],
    grammar: ["Present simple and continuous", "Past simple", "Future forms", "Comparatives", "Countable and uncountable nouns"],
    vocabularyTarget: 1200,
    reading: "Understand short stories, messages, and simple articles on familiar topics.",
    listening: "Catch the main idea and key details in slow, clear everyday speech.",
    speaking: "Maintain short conversations and describe experiences with basic fluency.",
    writing: "Write linked sentences, short messages, and a simple paragraph with a clear main idea.",
    units: [
      {
        id: "a2-unit-1",
        title: "Daily life in focus",
        description: "Talk about routines, current activities, and the people around you.",
        lessons: [
          { id: "a2-routine-grammar", title: "Routine or happening now?", skill: "grammar", minutes: 20, objective: "Choose present simple for routines and present continuous for actions in progress.", activity: "Sort six everyday sentences, then complete the quiz and write two true sentences about your day.", questions: [question("a2-g1-q1", "She ___ to college every day.", ["goes", "is going", "went"], 0, "A repeated routine uses present simple: she goes."), question("a2-g1-q2", "Please be quiet. I ___ for my exam.", ["study", "am studying", "studied"], 1, "An action happening now uses am/is/are + verb-ing.")] },
          { id: "a2-routine-vocabulary", title: "A day in the city", skill: "vocabulary", minutes: 15, objective: "Use common verbs and places for everyday errands.", activity: "Read the examples, add five useful words to your Vault, and use each in a personal sentence.", questions: [question("a2-v1-q1", "Which phrase means to buy food and household items?", ["run an errand", "take a break", "miss a train"], 0, "Run an errand means make a short trip to do a necessary task.")] },
          { id: "a2-routine-speaking", title: "Explain your routine", skill: "speaking", minutes: 10, objective: "Speak for one minute using sequence words.", activity: "Record or self-assess a one-minute answer: What does a normal weekday look like for you? Use first, then, after that, and finally.", questions: [] },
        ],
      },
      {
        id: "a2-unit-2",
        title: "Past experiences",
        description: "Recount events, describe feelings, and ask follow-up questions.",
        lessons: [
          { id: "a2-past-grammar", title: "Past simple storytelling", skill: "grammar", minutes: 20, objective: "Use regular and irregular past forms to sequence a short story.", activity: "Complete the quiz, then retell a memorable day in five sentences.", questions: [question("a2-g2-q1", "We ___ a small café near the station.", ["find", "found", "finded"], 1, "The past simple of find is found."), question("a2-g2-q2", "___ you enjoy the trip?", ["Did", "Were", "Have"], 0, "Past simple questions use did + subject + base verb.")] },
          { id: "a2-past-reading", title: "An unexpected journey", skill: "reading", minutes: 20, objective: "Identify sequence and specific details in a short narrative.", activity: "Read ‘The Wrong Train’ in the Reading Library, answer its questions, and save two expressions.", questions: [] },
          { id: "a2-past-writing", title: "A day to remember", skill: "writing", minutes: 25, objective: "Write a coherent 80–100 word past-tense paragraph.", activity: "Draft a paragraph with a clear beginning, two events, and a concluding feeling. Save a revision after checking verbs.", questions: [] },
        ],
      },
      {
        id: "a2-unit-3",
        title: "Plans and possibilities",
        description: "Discuss future arrangements, predictions, and choices.",
        lessons: [
          { id: "a2-future-grammar", title: "Plans, predictions, promises", skill: "grammar", minutes: 20, objective: "Distinguish going to, will, and present continuous for future meaning.", activity: "Match each situation to a future form and complete the quiz.", questions: [question("a2-g3-q1", "Look at those clouds! It ___ rain.", ["will", "is going to", "goes"], 1, "Present evidence for a prediction commonly uses going to."), question("a2-g3-q2", "I ___ my cousin at six. We booked a table.", ["meet", "will meet", "am meeting"], 2, "A fixed personal arrangement can use present continuous.")] },
          { id: "a2-future-listening", title: "Listen for arrangements", skill: "listening", minutes: 15, objective: "Identify times, places, and changes of plan.", activity: "Complete ‘Weekend Plans’ in Listening Station using device-generated audio, then answer both questions.", questions: [] },
          { id: "a2-future-speaking", title: "Make a weekend plan", skill: "speaking", minutes: 10, objective: "Make suggestions and respond naturally.", activity: "Speak for two minutes about a weekend plan. Include one suggestion, one reason, and one alternative.", questions: [] },
        ],
      },
    ],
  },
  {
    level: "B1",
    title: "Become an independent communicator",
    objectives: ["Manage unfamiliar travel and study situations", "Explain opinions with reasons", "Understand the main points of clear standard speech"],
    grammar: ["Present perfect", "Past continuous", "First and second conditionals", "Modals", "Relative clauses", "Reported speech"],
    vocabularyTarget: 2200,
    reading: "Understand straightforward factual texts and recognize a writer's general purpose.",
    listening: "Follow clear lectures, interviews, and discussions on familiar subjects.",
    speaking: "Tell structured stories, explain choices, and sustain conversations with some spontaneity.",
    writing: "Write organized paragraphs, personal emails, and simple opinion essays.",
    units: [
      {
        id: "b1-unit-1",
        title: "Experience and achievement",
        description: "Connect past experience to the present and discuss personal development.",
        lessons: [
          { id: "b1-perfect-grammar", title: "Present perfect in context", skill: "grammar", minutes: 25, objective: "Use present perfect for experience, recent results, and unfinished time.", activity: "Contrast present perfect and past simple in the quiz, then write three true experience statements.", questions: [question("b1-g1-q1", "I ___ three English podcasts this week.", ["listened to", "have listened to", "had listened to"], 1, "This week is unfinished, so present perfect is appropriate."), question("b1-g1-q2", "She ___ her certificate in 2025.", ["has earned", "earned", "has been earning"], 1, "A finished past time expression takes past simple.")] },
          { id: "b1-perfect-vocabulary", title: "Skills and achievement", skill: "vocabulary", minutes: 20, objective: "Use collocations such as gain confidence and achieve a goal.", activity: "Build a small collection for achievement vocabulary and write six collocations from your own experience.", questions: [question("b1-v1-q1", "Which collocation is natural?", ["gain confidence", "win confidence", "do confidence"], 0, "Gain confidence is the standard collocation.")] },
          { id: "b1-perfect-speaking", title: "A skill you developed", skill: "speaking", minutes: 15, objective: "Describe a process and its present result.", activity: "Speak for two minutes about a skill you have improved. Explain when you started, what changed, and what you can do now.", questions: [] },
        ],
      },
      {
        id: "b1-unit-2",
        title: "Choices and consequences",
        description: "Speculate, give advice, and discuss real or imagined results.",
        lessons: [
          { id: "b1-conditionals-grammar", title: "Conditionals that communicate", skill: "grammar", minutes: 25, objective: "Use zero, first, and second conditionals for facts, likely results, and imagined situations.", activity: "Complete the quiz and write one example of each conditional related to learning English.", questions: [question("b1-g2-q1", "If I had more time, I ___ another language.", ["will learn", "would learn", "learn"], 1, "An imagined present situation uses if + past simple, would + base verb."), question("b1-g2-q2", "If you heat ice, it ___.", ["melts", "would melt", "will melted"], 0, "A general truth uses the zero conditional.")] },
          { id: "b1-choices-reading", title: "A different kind of gap year", skill: "reading", minutes: 25, objective: "Infer attitude and distinguish opinions from facts.", activity: "Read ‘Learning Outside the Classroom’, answer the questions, and note the writer's main claim.", questions: [] },
          { id: "b1-choices-writing", title: "Should everyone learn online?", skill: "writing", minutes: 35, objective: "Write a balanced opinion with reasons and an example.", activity: "Write 140–170 words with an introduction, two supporting points, and a conclusion.", questions: [] },
        ],
      },
      {
        id: "b1-unit-3",
        title: "Media and information",
        description: "Report information, evaluate sources, and describe trends.",
        lessons: [
          { id: "b1-reported-grammar", title: "Reported speech essentials", skill: "grammar", minutes: 25, objective: "Report statements and questions with appropriate tense and pronoun changes.", activity: "Transform direct speech in the quiz, then report three things you heard this week.", questions: [question("b1-g3-q1", "‘I am busy.’ → He said he ___ busy.", ["is", "was", "has"], 1, "In reported speech, present simple often shifts to past simple."), question("b1-g3-q2", "‘Where do you live?’ → She asked me where I ___.", ["lived", "did live", "live"], 0, "Reported questions use statement word order.")] },
          { id: "b1-media-listening", title: "Interview for key details", skill: "listening", minutes: 20, objective: "Separate main ideas from supporting details in an interview.", activity: "Complete ‘A Community Project’ and save one useful spoken expression.", questions: [] },
          { id: "b1-media-speaking", title: "Summarize the news", skill: "speaking", minutes: 15, objective: "Summarize a report without reading it word for word.", activity: "Choose a short news item, listen or read twice, then give a 90-second spoken summary from keywords only.", questions: [] },
        ],
      },
    ],
  },
  {
    level: "B2",
    title: "Communicate with precision",
    objectives: ["Interact fluently without obvious strain", "Understand complex ideas and implied meaning", "Produce clear, detailed, well-organized text"],
    grammar: ["Present perfect continuous", "Past perfect", "Third and mixed conditionals", "Passive forms", "Advanced modals", "Participle clauses"],
    vocabularyTarget: 3500,
    reading: "Analyze articles and reports, identify stance, and follow complex lines of argument.",
    listening: "Understand extended speech, lectures, and natural discussions at reasonable speed.",
    speaking: "Argue a position, speculate, and respond to counterarguments with flexible language.",
    writing: "Write essays, reports, and formal messages with controlled cohesion and register.",
    units: [
      {
        id: "b2-unit-1",
        title: "Learning and the mind",
        description: "Discuss evidence, memory, and the science of skill development.",
        lessons: [
          { id: "b2-memory-grammar", title: "Perfect and continuous aspect", skill: "grammar", minutes: 30, objective: "Use perfect continuous forms to emphasize duration and recent activity.", activity: "Compare duration and result in the quiz, then describe your recent learning routine.", questions: [question("b2-g1-q1", "I ___ on this essay all morning; I need a break.", ["wrote", "have been writing", "had written"], 1, "Ongoing activity over a period leading to now uses present perfect continuous."), question("b2-g1-q2", "By the time we arrived, the lecture ___.", ["started", "has started", "had started"], 2, "Past perfect marks the earlier of two past events.")] },
          { id: "b2-memory-reading", title: "How memory changes", skill: "reading", minutes: 30, objective: "Trace claims and supporting evidence in an academic-style passage.", activity: "Read ‘The Testing Effect’, complete the comprehension questions, and extract three academic collocations.", questions: [] },
          { id: "b2-memory-writing", title: "Explain an effective method", skill: "writing", minutes: 40, objective: "Explain a process with accurate sequencing and cautious claims.", activity: "Write 180–220 words about a learning method. Define the method, explain why it may work, and acknowledge a limitation.", questions: [] },
        ],
      },
      {
        id: "b2-unit-2",
        title: "Technology and society",
        description: "Evaluate arguments and discuss hypothetical alternatives.",
        lessons: [
          { id: "b2-tech-grammar", title: "Mixed conditionals", skill: "grammar", minutes: 30, objective: "Connect imagined past choices to present results.", activity: "Complete the quiz and write two mixed-conditional sentences about technology.", questions: [question("b2-g2-q1", "If she had backed up the files, she ___ them now.", ["would not lose", "would not have lost", "will not lose"], 0, "Past condition + present result uses if + past perfect, would + base verb."), question("b2-g2-q2", "The software ___ before the update was released.", ["has tested", "had been tested", "was being testing"], 1, "Past perfect passive is had been + past participle.")] },
          { id: "b2-tech-listening", title: "Follow an argument", skill: "listening", minutes: 25, objective: "Identify stance, concession, and supporting detail.", activity: "Complete ‘Should Phones Be Limited in Class?’ and identify both sides of the argument.", questions: [] },
          { id: "b2-tech-speaking", title: "Defend a position", skill: "speaking", minutes: 20, objective: "Present a claim, support it, and concede a counterpoint.", activity: "Give a three-minute response to: Does technology improve learning? Use one concession and one specific example.", questions: [] },
        ],
      },
      {
        id: "b2-unit-3",
        title: "Work and formal communication",
        description: "Use appropriate register and precise qualifications.",
        lessons: [
          { id: "b2-formal-grammar", title: "Emphasis and cautious claims", skill: "grammar", minutes: 30, objective: "Use modals of deduction and softening language in formal contexts.", activity: "Complete the quiz and rewrite three overconfident claims more cautiously.", questions: [question("b2-g3-q1", "The results ___ be conclusive; the sample was very small.", ["must", "may not", "should have"], 1, "May not expresses uncertainty about a conclusion."), question("b2-g3-q2", "Which phrase softens a generalization?", ["In every case", "It seems that", "Obviously"], 1, "It seems that signals a cautious interpretation.")] },
          { id: "b2-formal-vocabulary", title: "Academic collocations", skill: "vocabulary", minutes: 25, objective: "Use precise verb-noun combinations in academic communication.", activity: "Add conduct research, draw a conclusion, address an issue, and four related collocations to a collection.", questions: [question("b2-v3-q1", "Which collocation is most natural?", ["draw a conclusion", "make a conclusion", "take a conclusion"], 0, "Draw a conclusion is the conventional academic collocation.")] },
          { id: "b2-formal-writing", title: "A formal request", skill: "writing", minutes: 35, objective: "Write a clear formal email with purpose, context, and a specific request.", activity: "Write 160–200 words requesting an extension for a project. Avoid informal phrasing and unnecessary apology.", questions: [] },
        ],
      },
    ],
  },
  {
    level: "C1",
    title: "Operate with advanced fluency",
    objectives: ["Express ideas fluently with precise nuance", "Understand demanding texts and implicit meaning", "Use language flexibly for academic and professional purposes"],
    grammar: ["Inversion", "Cleft sentences", "Advanced subordination", "Ellipsis and substitution", "Nuanced modality"],
    vocabularyTarget: 5000,
    reading: "Analyze long, complex texts, implicit claims, tone, and subtle distinctions.",
    listening: "Follow extended natural speech even when ideas are not explicitly signposted.",
    speaking: "Present complex ideas coherently, adapt register, and respond with precision and spontaneity.",
    writing: "Write sophisticated essays, syntheses, and critiques with consistent style and nuanced argument.",
    units: [
      {
        id: "c1-unit-1",
        title: "Argument and nuance",
        description: "Build complex claims while acknowledging uncertainty and alternative views.",
        lessons: [
          { id: "c1-argument-grammar", title: "Inversion for emphasis", skill: "grammar", minutes: 35, objective: "Use negative and restrictive adverbials with accurate inversion.", activity: "Complete the quiz, then rewrite two ordinary sentences with emphatic inversion.", questions: [question("c1-g1-q1", "___ had the meeting started than the fire alarm rang.", ["No sooner", "Not only", "Rarely"], 0, "No sooner + past perfect + than introduces an immediately following event."), question("c1-g1-q2", "Under no circumstances ___ personal data without permission.", ["you should share", "should you share", "you should to share"], 1, "A negative adverbial at the front triggers subject–auxiliary inversion.")] },
          { id: "c1-argument-reading", title: "Evaluate an implicit claim", skill: "reading", minutes: 40, objective: "Distinguish explicit evidence from implied assumptions.", activity: "Read ‘The Productivity Paradox’, answer the questions, and annotate one assumption in your notes.", questions: [] },
          { id: "c1-argument-writing", title: "A nuanced position", skill: "writing", minutes: 50, objective: "Develop and qualify a complex argument.", activity: "Write 250–300 words on whether productivity should be the main aim of education. Include a counterargument and a qualified conclusion.", questions: [] },
        ],
      },
      {
        id: "c1-unit-2",
        title: "Synthesis and research",
        description: "Combine sources and communicate relationships between ideas.",
        lessons: [
          { id: "c1-research-grammar", title: "Clefts and information focus", skill: "grammar", minutes: 35, objective: "Use it-clefts and what-clefts to control emphasis.", activity: "Complete the quiz and write two cleft sentences about your learning priorities.", questions: [question("c1-g2-q1", "What I need ___ more regular speaking practice.", ["is", "are", "be"], 0, "A what-cleft clause normally takes singular is."), question("c1-g2-q2", "It was the clarity of the evidence ___ changed my mind.", ["what", "that", "which it"], 1, "An it-cleft uses it + be + focused element + that.")] },
          { id: "c1-research-listening", title: "Track extended reasoning", skill: "listening", minutes: 30, objective: "Identify claims, qualifications, and implications in an extended talk.", activity: "Complete ‘Rethinking Attention’ and summarize the speaker's qualification in your own words.", questions: [] },
          { id: "c1-research-speaking", title: "Synthesize two viewpoints", skill: "speaking", minutes: 25, objective: "Compare positions without oversimplifying either.", activity: "Choose two sources on one issue. Give a four-minute synthesis explaining agreement, tension, and your evaluation.", questions: [] },
        ],
      },
      {
        id: "c1-unit-3",
        title: "Style and precision",
        description: "Control tone, concision, and rhetorical effect.",
        lessons: [
          { id: "c1-style-grammar", title: "Ellipsis and substitution", skill: "grammar", minutes: 35, objective: "Avoid repetition while preserving clarity in formal discourse.", activity: "Complete the quiz and revise a repetitive paragraph from your Writing Studio.", questions: [question("c1-g3-q1", "Some students prefer silence; others ___ background music.", ["do", "prefer to", "are"], 0, "Do substitutes for prefer background music and avoids repetition."), question("c1-g3-q2", "Which sentence is most concise and natural?", ["The results that were obtained were surprising.", "The results obtained were surprising.", "The results which were the ones obtained were surprising."], 1, "A reduced relative clause removes unnecessary wording.")] },
          { id: "c1-style-vocabulary", title: "Precision and connotation", skill: "vocabulary", minutes: 30, objective: "Select words for exact meaning and appropriate connotation.", activity: "Create a collection of near-synonyms and annotate the differences in tone and usage.", questions: [question("c1-v3-q1", "Which word usually has the most negative connotation?", ["thrifty", "economical", "stingy"], 2, "Stingy criticizes unwillingness to spend, unlike the more positive thrifty or neutral economical.")] },
          { id: "c1-style-writing", title: "Critical synthesis", skill: "writing", minutes: 60, objective: "Produce a cohesive critique with precise attribution and controlled style.", activity: "Write 280–350 words evaluating two approaches to language learning. Revise once for argument and once for concision.", questions: [] },
        ],
      },
    ],
  },
];

export interface GrammarTopic {
  id: string;
  level: CefrLevel;
  title: string;
  explanation: string;
  positive: string;
  negative: string;
  questionForm: string;
  examples: string[];
  mistakes: string[];
  quiz: ExerciseQuestion[];
}

export const GRAMMAR_TOPICS: GrammarTopic[] = [
  { id: "present-simple-continuous", level: "A2", title: "Present simple vs continuous", explanation: "Use present simple for routines, facts, and timetables. Use present continuous for actions in progress, temporary situations, and fixed arrangements.", positive: "I study English every evening. / I am studying grammar now.", negative: "I do not study on Sundays. / I am not studying now.", questionForm: "Do you study every day? / Are you studying now?", examples: ["Water boils at 100°C.", "She is staying with a friend this week."], mistakes: ["I am studying every day. → I study every day.", "She go → She goes."], quiz: [question("gr-a2-1", "He ___ for the bus at the moment.", ["waits", "is waiting", "wait"], 1, "At the moment signals an action in progress."), question("gr-a2-2", "The shop ___ at nine every morning.", ["opens", "is opening", "open"], 0, "A regular timetable uses present simple.")] },
  { id: "past-simple", level: "A2", title: "Past simple", explanation: "Use past simple for completed events at a finished past time. Learn irregular forms and use did for questions and negatives.", positive: "They visited Jeddah last weekend.", negative: "They did not visit the museum.", questionForm: "Did they enjoy the visit?", examples: ["I woke up early and caught the train.", "She did not answer because she was busy."], mistakes: ["did not went → did not go", "I was go → I went"], quiz: [question("gr-a2-3", "Where ___ you last night?", ["did go", "did you go", "you went"], 1, "Use did + subject + base verb."), question("gr-a2-4", "We ___ the film yesterday.", ["saw", "seen", "see"], 0, "See has the irregular past form saw.")] },
  { id: "future-forms", level: "A2", title: "Future forms", explanation: "Use going to for intentions and evidence-based predictions, will for decisions and offers, and present continuous for arrangements.", positive: "I am going to review ten words. / I will help you.", negative: "I am not going to stop. / I will not forget.", questionForm: "Are you going to practice? / Will you join me?", examples: ["We are meeting at seven.", "Look at the sky. It is going to rain."], mistakes: ["I will meeting → I will meet", "I going to → I am going to"], quiz: [question("gr-a2-5", "I have decided: I ___ practice every morning.", ["am going to", "will to", "going"], 0, "A prior intention uses going to."), question("gr-a2-6", "The phone is ringing. I ___ it.", ["answer", "will answer", "going to answer"], 1, "A decision made now commonly uses will.")] },
  { id: "present-perfect", level: "B1", title: "Present perfect", explanation: "Use present perfect to connect past events to now: experience, recent results, and unfinished periods. Do not use it with finished time expressions.", positive: "I have completed three lessons this week.", negative: "She has not finished the book yet.", questionForm: "Have you ever given a presentation?", examples: ["He has just arrived.", "We have known each other for years."], mistakes: ["I have seen him yesterday. → I saw him yesterday.", "I am living here since 2024. → I have lived here since 2024."], quiz: [question("gr-b1-1", "She ___ her keys, so she cannot get in.", ["lost", "has lost", "loses"], 1, "A past event with a present result uses present perfect."), question("gr-b1-2", "They ___ here since January.", ["lived", "have lived", "live"], 1, "Since January describes an unfinished period.")] },
  { id: "conditionals-b1", level: "B1", title: "First and second conditionals", explanation: "First conditional describes likely future results. Second conditional describes imagined or unlikely present and future situations.", positive: "If I practice, I will improve. / If I had time, I would read more.", negative: "If you do not review, you will forget. / If I were not busy, I would join.", questionForm: "What will you do if it rains? / What would you do if you won?", examples: ["If she studies tonight, she will be ready.", "If I were you, I would ask for feedback."], mistakes: ["If I will see him → If I see him", "If I would know → If I knew"], quiz: [question("gr-b1-3", "If we leave now, we ___ the early train.", ["will catch", "would catch", "caught"], 0, "A likely future result uses will + base verb."), question("gr-b1-4", "If I ___ more confident, I would present.", ["am", "were", "will be"], 1, "Second conditional uses past forms, often were for all subjects.")] },
  { id: "reported-speech", level: "B1", title: "Reported speech", explanation: "Report what someone said using appropriate pronoun, time, and tense changes. Reported questions use statement order.", positive: "She said that she was tired.", negative: "He told me that he did not agree.", questionForm: "She asked where I lived.", examples: ["‘I will call.’ → He said he would call.", "‘Are you ready?’ → She asked if I was ready."], mistakes: ["She asked where did I live → where I lived", "He said me → He told me / He said to me"], quiz: [question("gr-b1-5", "‘I can help.’ → He said he ___ help.", ["can", "could", "will"], 1, "Can commonly shifts to could."), question("gr-b1-6", "‘Why are you late?’ → She asked why I ___ late.", ["was", "were I", "am"], 0, "Use statement word order and backshift are to was/were as appropriate.")] },
  { id: "perfect-continuous", level: "B2", title: "Perfect continuous forms", explanation: "Perfect continuous forms emphasize the duration or continuity of an activity. Use present perfect continuous for activity leading to now and past perfect continuous for activity before another past point.", positive: "I have been practicing for an hour.", negative: "They had not been sleeping well.", questionForm: "How long have you been studying?", examples: ["Her eyes were tired because she had been reading.", "We have been discussing the same issue."], mistakes: ["I am studying since six → I have been studying since six", "He has been knowing → He has known"], quiz: [question("gr-b2-1", "By midnight, we ___ for six hours.", ["worked", "had been working", "have worked"], 1, "Duration before a past reference point uses past perfect continuous."), question("gr-b2-2", "You look exhausted. ___?", ["Did you run", "Have you been running", "Had you run"], 1, "Recent continuous activity with visible results fits present perfect continuous.")] },
  { id: "mixed-conditionals", level: "B2", title: "Third and mixed conditionals", explanation: "Third conditional imagines a different past. Mixed conditionals connect an imagined past condition to a present result, or a present condition to a past result.", positive: "If I had reviewed, I would have passed. / If I had saved earlier, I would be ready now.", negative: "If she had not called, we would not have known.", questionForm: "What would you have done if you had known?", examples: ["If he were more organized, he would not have missed the deadline."], mistakes: ["If I would have known → If I had known", "I would had gone → I would have gone"], quiz: [question("gr-b2-3", "If they had left earlier, they ___ the flight.", ["would catch", "would have caught", "caught"], 1, "An imagined past result uses would have + past participle."), question("gr-b2-4", "If I had accepted that job, I ___ abroad now.", ["would live", "would have lived", "lived"], 0, "Past condition and present result form a mixed conditional.")] },
  { id: "advanced-modals", level: "B2", title: "Modals of deduction and critique", explanation: "Use must, might, may, and could for degrees of certainty. Use should have and could have to comment on past alternatives.", positive: "She must be tired. / They could have called.", negative: "He cannot be serious. / You should not have ignored it.", questionForm: "Could she have forgotten?", examples: ["The lights are off, so they may have left.", "You should have checked the source."], mistakes: ["must to be → must be", "should of → should have"], quiz: [question("gr-b2-5", "She is not answering; she ___ be in a meeting.", ["must to", "might", "should have"], 1, "Might expresses a present possibility."), question("gr-b2-6", "You ___ me you were coming.", ["should have told", "should had told", "must tell"], 0, "A past criticism uses should have + past participle.")] },
  { id: "inversion", level: "C1", title: "Inversion and emphasis", explanation: "After negative or restrictive adverbials at the beginning of a clause, invert the subject and auxiliary. Use inversion selectively for formal emphasis.", positive: "Rarely have I seen such clear evidence.", negative: "Not only did she object, but she also proposed an alternative.", questionForm: "Little did I realize how complex the issue was.", examples: ["Under no circumstances should this data be shared.", "No sooner had we begun than the connection failed."], mistakes: ["Never I have seen → Never have I seen", "Not only she spoke → Not only did she speak"], quiz: [question("gr-c1-1", "Seldom ___ such a thoughtful response.", ["we have heard", "have we heard", "we heard"], 1, "A fronted restrictive adverbial requires inversion."), question("gr-c1-2", "Only after the interview ___ the full implications.", ["I understood", "did I understand", "I did understand"], 1, "Only after + time phrase leads to inversion in the main clause.")] },
  { id: "cleft-sentences", level: "C1", title: "Cleft sentences and focus", explanation: "Cleft structures divide a message into clauses to highlight one element. Common patterns are it-clefts and what-clefts.", positive: "It was the second study that changed the debate.", negative: "It is not the speed that matters but the accuracy.", questionForm: "Is it the cost that concerns you?", examples: ["What we need is more reliable evidence.", "It was Omar who noticed the pattern."], mistakes: ["What we need are → What we need is", "It is the evidence what matters → that matters"], quiz: [question("gr-c1-3", "What surprised me ___ the lack of evidence.", ["was", "were", "are"], 0, "What-clefts normally take singular agreement."), question("gr-c1-4", "It was not the method ___ the interpretation that failed.", ["what", "but", "which"], 1, "The contrast structure is it was not X but Y.")] },
  { id: "ellipsis-substitution", level: "C1", title: "Ellipsis and substitution", explanation: "Advanced writers avoid unnecessary repetition with auxiliary substitution, reduced clauses, and ellipsis, provided the meaning remains clear.", positive: "The first argument was persuasive; the second was less so.", negative: "Some agreed, but others did not.", questionForm: "Will they attend? I expect so.", examples: ["The data collected were inconclusive.", "She chose the qualitative approach rather than the quantitative one."], mistakes: ["Do not omit words needed to make the comparison clear.", "Avoid one when referring to an uncountable noun."], quiz: [question("gr-c1-5", "I did not expect to finish, but I ___.", ["did", "finished it", "was"], 0, "Did substitutes for the repeated finite verb phrase."), question("gr-c1-6", "The participants ___ were mostly undergraduates.", ["interviewed", "who interviewed", "interviewing"], 0, "A past participle reduces who were interviewed.")] },
];

export interface ReadingPassage {
  id: string;
  level: CefrLevel;
  type: "Short story" | "Article" | "Academic text" | "News-style" | "Essay" | "Advanced discussion";
  title: string;
  description: string;
  content: string;
  questions: ExerciseQuestion[];
}

export const READING_PASSAGES: ReadingPassage[] = [
  { id: "wrong-train", level: "A2", type: "Short story", title: "The Wrong Train", description: "A simple narrative about an unexpected journey.", content: "Last Saturday, Lina decided to visit her aunt in a nearby town. She arrived at the station early and bought a cup of tea. When a train stopped at her platform, she hurried aboard without checking the screen. Twenty minutes later, the train stopped beside a wide river. Lina did not remember a river on her usual route. She asked the man beside her where the train was going. ‘To the coast,’ he said. Lina felt embarrassed, but the man smiled and helped her plan the journey back. She had to wait an hour at the next station. While she waited, she found a small bookshop and bought a collection of short stories. She finally reached her aunt's house in the evening. ‘Today was a mistake,’ Lina said, ‘but it was not a wasted day.’", questions: [question("read-a2-1", "Why did Lina take the wrong train?", ["She arrived late.", "She did not check the screen.", "The man gave her the wrong ticket."], 1, "The passage says she hurried aboard without checking the screen."), question("read-a2-2", "What did Lina do while she waited?", ["She visited a bookshop.", "She called her aunt.", "She walked beside the river."], 0, "She found a small bookshop and bought stories.")] },
  { id: "small-habits", level: "A2", type: "Article", title: "Small Habits, Real Change", description: "An accessible article about practical routines.", content: "Many people begin a new routine with an ambitious plan. They promise to exercise for an hour or study for three hours every day. After a busy week, the plan disappears. A smaller habit often works better because it is easier to repeat. For example, a learner might read one page after breakfast or listen to a short podcast on the way home. These actions seem minor, but repetition builds confidence. The key is to connect the new habit to something you already do. It also helps to record each completed session. A record does not make the work more important, but it makes your effort visible and helps you choose the next step.", questions: [question("read-a2-3", "What problem does the writer describe?", ["Small habits are too easy.", "Ambitious plans can be difficult to maintain.", "Breakfast interrupts study."], 1, "The writer says an ambitious plan may disappear after a busy week."), question("read-a2-4", "Why should a learner record sessions?", ["To make effort visible", "To avoid reading", "To make every session longer"], 0, "A record makes effort visible and supports the next choice.")] },
  { id: "outside-classroom", level: "B1", type: "Essay", title: "Learning Outside the Classroom", description: "An opinion essay on experiential learning.", content: "A gap year is often described as a break from education, but this description can be misleading. For many students, a year of work, volunteering, or travel becomes a different kind of education. Unlike a classroom exercise, a real problem rarely arrives with clear instructions. A volunteer may have to explain an idea to a skeptical audience, manage a limited budget, or change plans when weather disrupts an event. These experiences can develop judgment and resilience. However, a gap year is not automatically valuable. Without reflection, a busy schedule may teach very little. Students benefit most when they set questions before an experience and review what happened afterwards. The value lies not simply in going somewhere new, but in thinking carefully about what the experience means.", questions: [question("read-b1-1", "What is the writer's main claim?", ["Every student should travel.", "A gap year teaches more than school.", "A gap year is most useful with reflection."], 2, "The final sentences emphasize setting questions and reviewing experience."), question("read-b1-2", "Which skill is directly mentioned?", ["Computer programming", "Managing a limited budget", "Writing scientific papers"], 1, "Managing a limited budget is listed as a real problem.")] },
  { id: "local-library", level: "B1", type: "News-style", title: "The Library That Stayed Open", description: "A news-style report about a community response.", content: "When the central library in a northern town lost part of its funding, residents expected opening hours to be reduced immediately. Instead, a group of local businesses and volunteers proposed a six-month experiment. Shops contributed small grants, while trained volunteers helped at the information desk during two evening sessions each week. Professional librarians continued to manage collections and supervise services. After six months, evening visits had risen by a fifth, although weekend numbers remained unchanged. The council described the project as promising but warned that volunteer support could not replace permanent funding. A public meeting next month will consider whether the model should continue for another year.", questions: [question("read-b1-3", "What happened to evening visits?", ["They doubled.", "They increased by 20%.", "They stayed the same."], 1, "The report states that evening visits rose by a fifth."), question("read-b1-4", "What concern did the council express?", ["Volunteers were not trained.", "Weekend opening was too popular.", "Volunteer support cannot replace permanent funding."], 2, "The council explicitly warned about replacing permanent funding.")] },
  { id: "testing-effect", level: "B2", type: "Academic text", title: "The Testing Effect", description: "An academic-style explanation of retrieval practice.", content: "Students often equate fluent rereading with durable learning. A familiar page feels clear, so it is tempting to conclude that its content has been mastered. Research on retrieval practice complicates this assumption. In many experimental settings, attempting to recall information strengthens later retention more effectively than simply studying the material again. This phenomenon is commonly called the testing effect. Its value does not imply that every test is beneficial or that initial study is unnecessary. A learner must first encounter a coherent explanation, and retrieval attempts need timely feedback to prevent errors from becoming established. The timing and difficulty of practice also matter. A question that is far beyond the learner's current knowledge may produce frustration rather than useful retrieval. Used thoughtfully, however, low-stakes quizzes can serve both as learning events and as evidence of what remains fragile.", questions: [question("read-b2-1", "Why can rereading be misleading?", ["It always creates errors.", "Familiarity can be mistaken for mastery.", "It takes longer than testing."], 1, "The opening explains that fluency may feel like mastery."), question("read-b2-2", "Which qualification does the writer make?", ["Tests should replace all explanations.", "Retrieval is useful only for advanced learners.", "Practice needs suitable difficulty and feedback."], 2, "The passage explicitly discusses feedback, timing, and difficulty.")] },
  { id: "phones-class", level: "B2", type: "Advanced discussion", title: "Attention in the Digital Classroom", description: "A balanced discussion of technology and attention.", content: "The debate about phones in classrooms is often framed as a choice between discipline and freedom. Both terms, however, conceal important design questions. A device can provide immediate access to sources, accessibility tools, and collaborative documents; it can also deliver an uninterrupted stream of unrelated prompts. Simply banning every screen may remove useful support, while unrestricted access may place an unreasonable burden on self-control. A more productive approach is to align device use with the purpose of a lesson. Teachers can distinguish moments when a tool contributes to inquiry from moments when sustained attention is the central objective. Such policies require consistency and explanation. Students are more likely to understand a restriction when they see how it protects an activity rather than when it is presented as a general suspicion of technology.", questions: [question("read-b2-3", "What does the writer recommend?", ["A total ban", "Unrestricted access", "Rules linked to lesson purpose"], 2, "The writer proposes aligning device use with each lesson's purpose."), question("read-b2-4", "Why should restrictions be explained?", ["Students understand how restrictions support an activity.", "Devices become less expensive.", "Teachers no longer need consistency."], 0, "Explanation helps students see the activity being protected.")] },
  { id: "productivity-paradox", level: "C1", type: "Advanced discussion", title: "The Productivity Paradox", description: "A nuanced critique of measurement and educational value.", content: "When educational institutions seek to demonstrate value, measurable output offers an attractive solution: more completed modules, faster feedback, higher participation rates. Yet the apparent precision of such indicators can obscure a paradox. Optimizing what is easily counted may divert attention from capacities that resist rapid measurement, including intellectual independence and the willingness to revise a cherished assumption. This is not an argument against evidence. Rather, it is an argument for interpreting metrics within a broader account of learning. A participation figure may reveal access, for instance, without revealing the quality of engagement. Likewise, speed of completion can indicate efficiency or superficiality, depending on the task. The difficulty arises when a proxy silently becomes the objective. Once that substitution occurs, learners and teachers rationally adapt their behavior to the measure, even when the adaptation undermines the institution's stated purpose. Responsible evaluation therefore requires not only reliable data but also a recurring examination of what the data fail to represent.", questions: [question("read-c1-1", "What is the central paradox?", ["Measurement can improve every capacity equally.", "Optimizing measurable output may weaken less measurable aims.", "Participation data are always unreliable."], 1, "The passage warns that measurable optimization may divert attention from other capacities."), question("read-c1-2", "What does ‘a proxy silently becomes the objective’ imply?", ["A measure replaces the goal it was intended to represent.", "Learners receive no feedback.", "Institutions stop collecting data."], 0, "The proxy is the metric; the objective is the underlying educational goal.")] },
  { id: "uncertain-language", level: "C1", type: "Essay", title: "The Discipline of Uncertainty", description: "An essay on precision, confidence, and qualified claims.", content: "Cautious language is sometimes mistaken for weak thinking. In academic and professional contexts, however, qualification often signals the opposite: a disciplined awareness of what an argument can support. To claim that an intervention ‘may improve retention under particular conditions’ is less dramatic than declaring that it ‘transforms learning,’ but the narrower statement invites more useful scrutiny. It identifies an outcome, leaves room for variation, and encourages others to examine the conditions. Excessive hedging can, of course, make a text vague or evasive. The aim is not to dilute every assertion but to calibrate confidence. Strong writing distinguishes established findings from interpretations and plausible conjectures. This distinction allows readers to evaluate a claim without having to guess the degree of commitment behind it. Precision about uncertainty is therefore neither decoration nor retreat; it is part of the substance of an argument.", questions: [question("read-c1-3", "How does the writer view qualification?", ["As evidence of weak thinking", "As a way to calibrate confidence", "As a reason to avoid all claims"], 1, "The writer argues that qualification reflects disciplined awareness."), question("read-c1-4", "What risk accompanies excessive hedging?", ["It may make writing vague or evasive.", "It makes claims too easy to verify.", "It eliminates interpretation."], 0, "The passage explicitly identifies vagueness and evasiveness as risks.")] },
];

export interface ListeningExercise {
  id: string;
  level: CefrLevel;
  title: string;
  description: string;
  transcript: string;
  expressions: string[];
  questions: ExerciseQuestion[];
}

export const LISTENING_EXERCISES: ListeningExercise[] = [
  { id: "weekend-plans", level: "A2", title: "Weekend Plans", description: "Two friends arrange a simple Saturday outing.", transcript: "Maya: Are you free on Saturday morning? Daniel: I have a dentist appointment at nine, but I am free after eleven. Maya: Great. Do you want to meet at the city museum? Daniel: I would rather spend time outside. How about the park near the river? Maya: That sounds good. Let us meet at the north entrance at half past eleven. Daniel: Perfect. If it rains, we can go to the café across the road instead.", expressions: ["Are you free…?", "I would rather…", "How about…?", "That sounds good."], questions: [question("listen-a2-1", "When will they meet?", ["9:00", "11:00", "11:30"], 2, "They agree on half past eleven."), question("listen-a2-2", "What is their bad-weather plan?", ["Visit the museum", "Go to a café", "Cancel the day"], 1, "They will go to the café across the road if it rains.")] },
  { id: "useful-routine", level: "A2", title: "A Useful Routine", description: "A learner describes a short daily routine.", transcript: "I used to wait for a long free evening before I studied English. That free evening rarely came. Now I practice for twenty minutes after dinner. First, I review five old words. Then I listen to a short conversation and write down one expression. On Fridays, I record myself talking about my week. I still make mistakes, but the routine is easy to repeat, and I no longer feel guilty about missing a long study session.", expressions: ["used to", "write down", "record myself", "no longer"], questions: [question("listen-a2-3", "When does the speaker study now?", ["Before breakfast", "After dinner", "Late on Friday only"], 1, "The speaker practices after dinner."), question("listen-a2-4", "What happens on Fridays?", ["A long study session", "A vocabulary test", "A speaking recording"], 2, "The speaker records a spoken summary of the week.")] },
  { id: "community-project", level: "B1", title: "A Community Project", description: "An interview about a local initiative.", transcript: "Interviewer: What problem was your project trying to solve? Sara: We noticed that many older residents wanted to use online services, but the available classes moved too quickly. Interviewer: So you offered basic lessons? Sara: Yes, but we changed the format. Instead of one long lecture, we ran short practice sessions. Each learner worked with a volunteer and chose one useful task, such as booking an appointment. Interviewer: Did everything go smoothly? Sara: Not at first. We had more learners than volunteers in January. We solved that by asking local students to join us. The most encouraging result is that several learners now help newcomers themselves.", expressions: ["move too quickly", "instead of", "not at first", "encouraging result"], questions: [question("listen-b1-1", "Why did they change the classes?", ["Learners wanted online services.", "The original classes moved too quickly.", "There were too many volunteers."], 1, "The available classes moved too quickly for learners."), question("listen-b1-2", "How was the January problem addressed?", ["Local students volunteered.", "Sessions became longer.", "Appointments were cancelled."], 0, "Local students joined to address the volunteer shortage.")] },
  { id: "careful-headlines", level: "B1", title: "Reading Headlines Carefully", description: "A short report about interpreting information.", transcript: "A dramatic headline can make a small study sound like a final answer. Before sharing a story, look beyond the headline and ask three questions. Who carried out the research? How many people took part? Does the report describe a connection or a cause? A connection between two things does not prove that one caused the other. You do not need to be a scientist to read carefully. You only need to pause, check the original source when possible, and notice when a claim goes further than the evidence.", expressions: ["look beyond", "carry out research", "take part", "go further than the evidence"], questions: [question("listen-b1-3", "Which question is recommended?", ["Is the headline dramatic?", "How many people took part?", "Is the story popular?"], 1, "Sample size is one of the three questions."), question("listen-b1-4", "What does a connection fail to prove?", ["That research happened", "That one thing caused another", "That a source exists"], 1, "Correlation alone does not establish causation.")] },
  { id: "phones-debate", level: "B2", title: "Should Phones Be Limited in Class?", description: "A discussion containing claims and concessions.", transcript: "Speaker A: I support limiting phones during discussion lessons. It is difficult to sustain a complex exchange when half the group is checking notifications. Speaker B: I understand the concern, but a blanket rule would create problems. Some students use phones for translation, captions, or assistive tools. Speaker A: That is fair. I am not arguing that devices have no educational value. My point is that the default should depend on the activity. During research, a phone may be useful. During a seminar, we could agree to keep it out of sight unless someone needs it for access. Speaker B: I could support that if the exceptions were clear and students helped design the agreement. Otherwise, the policy may feel like control rather than a shared learning decision.", expressions: ["blanket rule", "assistive tools", "my point is", "shared learning decision"], questions: [question("listen-b2-1", "What does Speaker A concede?", ["Phones have no value.", "Devices can have educational value.", "Notifications improve seminars."], 1, "Speaker A explicitly accepts educational value."), question("listen-b2-2", "What condition does Speaker B add?", ["Students should help design clear exceptions.", "Research must use phones.", "Teachers should decide secretly."], 0, "Speaker B supports the policy if exceptions are clear and participatory.")] },
  { id: "hybrid-work", level: "B2", title: "The Hybrid Work Question", description: "A measured account of advantages and trade-offs.", transcript: "Hybrid work is often praised for combining autonomy with collaboration, but the outcome depends on how deliberately the arrangement is designed. Remote days can protect concentrated work and eliminate commuting. Office days can support informal learning and unplanned conversation. Problems arise when organizations retain the costs of both arrangements without gaining their benefits. If every day includes the same sequence of video meetings, location makes little difference. If office attendance is required but no one coordinates which days colleagues attend, employees may commute simply to sit alone. The practical question is not whether hybrid work is universally better. It is which tasks benefit from which environment, and whether the schedule reflects that analysis.", expressions: ["protect concentrated work", "retain the costs", "coordinate", "the practical question"], questions: [question("listen-b2-3", "What determines the success of hybrid work?", ["Its popularity", "How deliberately it is designed", "The number of offices"], 1, "The speaker says outcomes depend on deliberate design."), question("listen-b2-4", "Why can required office attendance fail?", ["Employees refuse video meetings.", "Colleagues may not coordinate attendance days.", "Remote work eliminates conversation."], 1, "Uncoordinated attendance can leave employees commuting to sit alone.")] },
  { id: "rethinking-attention", level: "C1", title: "Rethinking Attention", description: "An extended argument about attention and environment.", transcript: "Attention is frequently treated as an individual virtue: those who concentrate are disciplined, while those who drift are assumed to lack resolve. This moral framing captures only part of the picture. Attention is also an interaction between a task, an environment, and a person's present capacity. A notification-free room will not make an incoherent lecture engaging, just as an inspiring speaker may struggle to compete with a stream of interruptions. This does not mean that personal responsibility is irrelevant. It means that exhortations to try harder are insufficient when the structure of an activity works against sustained thought. We should therefore be cautious about attributing every lapse to character. A more demanding question is whether our institutions design conditions in which sustained attention is plausible. The answer has implications not only for productivity, but for the kinds of understanding we can reasonably expect people to develop.", expressions: ["moral framing", "captures only part of the picture", "exhortations", "attribute a lapse to character"], questions: [question("listen-c1-1", "What does the speaker consider insufficient?", ["Personal responsibility", "Notification-free rooms", "Simply telling people to try harder"], 2, "Exhortations to try harder are described as insufficient."), question("listen-c1-2", "What broader question does the speaker propose?", ["Whether attention is a virtue", "Whether institutions make sustained attention plausible", "Whether lectures should be shorter"], 1, "The speaker asks whether institutions design suitable conditions.")] },
  { id: "evidence-certainty", level: "C1", title: "Evidence and Certainty", description: "A subtle explanation of qualified interpretation.", transcript: "There is a temptation to treat confident prose as evidence of confident knowledge. Yet stylistic certainty and epistemic certainty are not identical. A writer may sound decisive because the evidence is overwhelming, because an audience expects simplicity, or because qualifications have been edited out in the interest of brevity. Readers should therefore attend not only to the strength of a claim but also to the reasoning that licenses it. This is particularly important when findings cross disciplinary or cultural boundaries. A result obtained in one setting may be relevant elsewhere without being directly transferable. The most useful interpretation is often neither uncritical acceptance nor reflexive skepticism, but a precise account of where the evidence applies and what remains unresolved.", expressions: ["epistemic certainty", "license a claim", "directly transferable", "reflexive skepticism"], questions: [question("listen-c1-3", "Why might confident prose be misleading?", ["All writers avoid qualifications.", "Style does not necessarily reflect the state of knowledge.", "Evidence cannot cross cultures."], 1, "The speaker distinguishes stylistic from epistemic certainty."), question("listen-c1-4", "What interpretation does the speaker favor?", ["Uncritical acceptance", "Reflexive skepticism", "A precise account of scope and uncertainty"], 2, "The final sentence advocates a precise account of application and unresolved questions.")] },
];

export interface PracticePrompt {
  id: string;
  level: CefrLevel;
  title: string;
  instruction: string;
  objectives: string[];
}

export const SPEAKING_PROMPTS: PracticePrompt[] = [
  { id: "speak-a2-1", level: "A2", title: "Your daily routine", instruction: "Speak for one minute about a normal weekday. Use four sequence words and one frequency adverb.", objectives: ["Present simple accuracy", "Basic fluency", "Clear sequencing"] },
  { id: "speak-a2-2", level: "A2", title: "A recent day out", instruction: "Describe where you went, who you were with, and one thing you enjoyed.", objectives: ["Past simple", "Specific detail", "Natural pausing"] },
  { id: "speak-b1-1", level: "B1", title: "A skill worth learning", instruction: "Speak for two minutes about a skill you would like to develop and how you would practice it.", objectives: ["Reasons and examples", "Would forms", "Sustained speech"] },
  { id: "speak-b1-2", level: "B1", title: "An unexpected problem", instruction: "Tell a story about a problem, how you responded, and what you learned.", objectives: ["Narrative structure", "Past tenses", "Reflection"] },
  { id: "speak-b2-1", level: "B2", title: "Technology and attention", instruction: "Argue whether notifications should be limited during study. Include a concession.", objectives: ["Position and support", "Concession", "Flexible vocabulary"] },
  { id: "speak-b2-2", level: "B2", title: "An effective learning method", instruction: "Explain a method, why it may work, and one limitation.", objectives: ["Cautious claims", "Process language", "Coherent explanation"] },
  { id: "speak-c1-1", level: "C1", title: "What should education measure?", instruction: "Develop a four-minute response with a nuanced claim, counterargument, and conclusion.", objectives: ["Complex argument", "Nuance", "Cohesion"] },
  { id: "speak-c1-2", level: "C1", title: "Certainty in public communication", instruction: "Discuss when qualified language improves trust and when it may reduce clarity.", objectives: ["Abstract discussion", "Register", "Spontaneous qualification"] },
];

export interface WritingPrompt {
  id: string;
  level: CefrLevel;
  type: WritingEntry["type"];
  title: string;
  prompt: string;
  objectives: string[];
}

export const WRITING_PROMPTS: WritingPrompt[] = [
  { id: "write-a2-1", level: "A2", type: "paragraph", title: "My everyday routine", prompt: "Write 80–100 words about your routine. Use sequence words and at least two frequency expressions.", objectives: ["Sentence structure", "Present simple", "Basic cohesion"] },
  { id: "write-a2-2", level: "A2", type: "informal", title: "A message to a friend", prompt: "Write an informal message describing a recent day and inviting your friend to do something next weekend.", objectives: ["Past events", "Future arrangement", "Informal register"] },
  { id: "write-b1-1", level: "B1", type: "opinion", title: "Learning online", prompt: "Write 140–170 words giving your opinion on online learning. Include two reasons and one example.", objectives: ["Paragraph organization", "Opinion language", "Supporting detail"] },
  { id: "write-b1-2", level: "B1", type: "summary", title: "Summarize an experience", prompt: "Read a short article, then summarize its main idea and two details in 100–130 words without copying sentences.", objectives: ["Main idea", "Paraphrase", "Concise reporting"] },
  { id: "write-b2-1", level: "B2", type: "essay", title: "Does technology improve learning?", prompt: "Write 200–240 words. Present a position, support it, acknowledge a counterargument, and reach a clear conclusion.", objectives: ["Argument development", "Coherence", "Vocabulary range"] },
  { id: "write-b2-2", level: "B2", type: "formal", title: "Request for an extension", prompt: "Write a formal email explaining why you need more time for a project and proposing a realistic new deadline.", objectives: ["Formal register", "Clear purpose", "Cautious language"] },
  { id: "write-c1-1", level: "C1", type: "academic", title: "The purpose of assessment", prompt: "Write 280–350 words evaluating whether assessment should measure performance, support learning, or do both. Develop a nuanced argument.", objectives: ["Academic expression", "Qualified claims", "Synthesis"] },
  { id: "write-c1-2", level: "C1", type: "essay", title: "The value of uncertainty", prompt: "Write a critical essay on why precise uncertainty matters in public communication. Distinguish calibration from evasiveness.", objectives: ["Abstract argument", "Connotation", "Controlled style"] },
];

export interface PhoneticSound {
  id: string;
  symbol: string;
  name: string;
  type: "Vowel" | "Consonant" | "Connected speech" | "Stress and intonation";
  example: string;
  tip: string;
  difficulty: string;
}

export const PHONETIC_SOUNDS: PhoneticSound[] = [
  { id: "sound-ee", symbol: "/iː/", name: "Long E", type: "Vowel", example: "sheep, leave, team", tip: "Spread your lips slightly and hold the vowel longer than /ɪ/.", difficulty: "Do not confuse sheep with ship." },
  { id: "sound-i", symbol: "/ɪ/", name: "Short I", type: "Vowel", example: "ship, live, sit", tip: "Keep the tongue relaxed and the sound short.", difficulty: "Avoid adding a long /iː/ sound." },
  { id: "sound-ae", symbol: "/æ/", name: "Ash vowel", type: "Vowel", example: "cat, bad, answer", tip: "Open your jaw and keep the tongue low and forward.", difficulty: "Distinguish bad from bed." },
  { id: "sound-schwa", symbol: "/ə/", name: "Schwa", type: "Vowel", example: "about, teacher, support", tip: "Use a short, relaxed, unstressed vowel.", difficulty: "Reduce unstressed syllables instead of giving every vowel equal force." },
  { id: "sound-th", symbol: "/θ/ and /ð/", name: "TH sounds", type: "Consonant", example: "think, this, healthy", tip: "Place the tongue lightly between the teeth; add voice for /ð/.", difficulty: "Avoid substituting /s/, /z/, /t/, or /d/." },
  { id: "sound-r", symbol: "/ɹ/", name: "American R", type: "Consonant", example: "right, world, harder", tip: "Bunch or retroflex the tongue without touching the roof of the mouth.", difficulty: "Pronounce final and post-vowel R in American English." },
  { id: "sound-vw", symbol: "/v/ and /w/", name: "V versus W", type: "Consonant", example: "vest/west, vine/wine", tip: "For /v/, touch the lower lip with upper teeth; for /w/, round both lips.", difficulty: "Keep vest and west distinct." },
  { id: "word-stress", symbol: "ˈ", name: "Word stress", type: "Stress and intonation", example: "PREsent (noun), preSENT (verb)", tip: "Make the stressed syllable longer, louder, and clearer in pitch.", difficulty: "Incorrect stress can make a familiar word hard to recognize." },
  { id: "sentence-stress", symbol: "↗ ↘", name: "Sentence stress and intonation", type: "Stress and intonation", example: "I WANTED to CALL you YESTERDAY.", tip: "Stress content words and use pitch movement to signal intention.", difficulty: "Avoid giving every word equal emphasis." },
  { id: "linking", symbol: "‿", name: "Linking and connected speech", type: "Connected speech", example: "an‿apple, turn‿it‿off", tip: "Connect a final consonant to a following vowel without inserting a pause.", difficulty: "Keep words recognizable while reducing unnatural separation." },
];

export const LEVEL_ASSESSMENTS = CURRICULUM.map((level) => ({
  id: `assessment-${level.level.toLowerCase()}`,
  level: level.level,
  title: `${level.level} CEFR Level Assessment`,
  description: `A checkpoint covering selected ${level.level} grammar and comprehension objectives. Your result is saved as an actual attempt.`,
  questions: level.units
    .flatMap((unit) => unit.lessons)
    .flatMap((lesson) => lesson.questions)
    .slice(0, 8),
}));

export const ALL_LESSONS = CURRICULUM.flatMap((level) =>
  level.units.flatMap((unit) => unit.lessons.map((lesson) => ({ ...lesson, level: level.level, unitId: unit.id, unitTitle: unit.title }))),
);

export const ALL_CONTENT_QUESTIONS = [
  ...GRAMMAR_TOPICS.flatMap((topic) => topic.quiz),
  ...READING_PASSAGES.flatMap((passage) => passage.questions),
  ...LISTENING_EXERCISES.flatMap((exercise) => exercise.questions),
];
