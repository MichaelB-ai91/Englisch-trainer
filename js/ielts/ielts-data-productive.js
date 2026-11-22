/* ielts-data-productive.js — Inhalte für Writing und Speaking (IELTS-Vorbereitung).
   Eigenständig verfasstes Übungsmaterial im Stil des IELTS-Tests (keine Original-Prüfungsfragen).
   Bewertung = Selbsteinschätzung anhand der vier Kriterien (keine automatische KI-Bewertung).
   Die Band-Beschreibungen sind eigene, stark verkürzte Formulierungen, keine Kopie der offiziellen Descriptors. */

/* Zeitlimit (Sekunden) und Mindestwörter je Niveau und Task */
const IELTS_WRITING = [
  /* ---------- Beginner ---------- */
  {
    id: "writing-beginner-t1-1", level: "beginner", task: 1, title: "Free-time activities",
    timeLimitSec: 600, minWords: 60,
    prompt: "The table shows how 100 boys and 100 girls aged twelve spend their free time. Describe the main information. Write at least 60 words.",
    data: { caption: "Favourite free-time activity (% of students)", headers: ["Activity", "Boys (%)", "Girls (%)"], rows: [["Football", 40, 15], ["Reading", 15, 35], ["Music", 20, 30], ["Video games", 25, 20]] },
    model: `The table shows how 100 boys and 100 girls aged twelve spend their free time. Boys like football best. Forty percent of the boys play football, but only fifteen percent of the girls do. Girls prefer reading: thirty-five percent of them read in their free time, compared with only fifteen percent of the boys. Music is also more popular with girls (30%) than with boys (20%). Video games are a little more popular with boys (25%) than with girls (20%).

Overall, boys prefer active activities and games, while girls prefer quieter activities.`,
  },
  {
    id: "writing-beginner-t1-2", level: "beginner", task: 1, title: "Museum visitors",
    timeLimitSec: 600, minWords: 60,
    prompt: "The table shows how many people visited a small museum on four days last week. Describe the main information. Write at least 60 words.",
    data: { caption: "Visitors to a small museum", headers: ["Day", "Adults", "Children"], rows: [["Monday", 60, 20], ["Wednesday", 45, 30], ["Saturday", 180, 130], ["Sunday", 150, 130]] },
    model: `The table shows the number of adults and children who visited a small museum on four days last week. The museum was quiet on Monday and Wednesday. On Monday there were 60 adults and 20 children, and on Wednesday there were 45 adults and 30 children. At the weekend, it was much busier. On Saturday 180 adults and 130 children came, and on Sunday there were 150 adults and 130 children. In total, Saturday was the busiest day with 310 visitors.

Overall, more adults than children visited the museum on every day.`,
  },
  {
    id: "writing-beginner-t2-1", level: "beginner", task: 2, title: "City or countryside?",
    timeLimitSec: 900, minWords: 100,
    prompt: "Do you prefer living in a city or in the countryside? Give reasons for your answer. Write at least 100 words.",
    model: `I prefer living in a city because there are many things to do and it is easy to travel. First, a city has shops, cinemas and restaurants near my home. I can meet friends after work and go to many places by bus or train, so I do not need a car. Second, there are more jobs in a city, and good schools and hospitals are close.

However, a city can be noisy and expensive, and the air is not always clean. The countryside is quiet and beautiful, and many people feel calm there, but I think it can be boring and far from important services.

In conclusion, I like the city more, although I sometimes visit the countryside at the weekend to relax.`,
  },
  {
    id: "writing-beginner-t2-2", level: "beginner", task: 2, title: "Studying alone or with friends",
    timeLimitSec: 900, minWords: 100,
    prompt: "Is it better to study alone or with friends? Give reasons and examples. Write at least 100 words.",
    model: `In my opinion, it is better to study with friends for most subjects. When we study together, we can ask each other questions and explain difficult words. For example, my friend Anna helped me with English grammar last year, and I helped her with maths. This makes learning more interesting and we do not feel bored.

On the other hand, studying alone is useful when I need to concentrate, for instance before an exam, because friends can sometimes talk too much. I also like to read new texts alone first.

In conclusion, I think the best way is to use both: study alone first and then meet friends to check the answers and practise speaking.`,
  },

  /* ---------- Intermediate ---------- */
  {
    id: "writing-intermediate-t1-1", level: "intermediate", task: 1, title: "Household spending",
    timeLimitSec: 900, minWords: 100,
    prompt: "The table compares the average monthly spending of a household in 2010 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 100 words.",
    data: { caption: "Average monthly household spending (€)", headers: ["Category", "2010", "2020"], rows: [["Housing", 850, 1020], ["Food", 420, 450], ["Transport", 310, 280], ["Leisure", 190, 260]] },
    model: `The table compares how an average household spent its money each month in 2010 and in 2020. Housing was the largest cost in both years and rose from €850 to €1,020. Spending on food increased slightly, from €420 to €450, while transport was the only category that fell, dropping from €310 to €280. The biggest percentage rise was in leisure, which went up from €190 to €260. It is also noticeable that housing alone accounted for around half of total spending in 2020, at roughly 51 percent.

Overall, total monthly spending increased from €1,770 to €2,010, mainly because of higher housing and leisure costs.`,
  },
  {
    id: "writing-intermediate-t1-2", level: "intermediate", task: 1, title: "Public transport use",
    timeLimitSec: 900, minWords: 100,
    prompt: "The table shows how many thousand passengers used public transport each day in three cities. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 100 words.",
    data: { caption: "Daily public transport passengers (thousands)", headers: ["City", "2000", "2010", "2020"], rows: [["Northford", 120, 150, 210], ["Eastbay", 95, 110, 90], ["Westport", 60, 85, 140]] },
    model: `The table shows how many thousand passengers used public transport each day in three cities in 2000, 2010 and 2020. Northford had the highest figures throughout, rising steadily from 120,000 in 2000 to 150,000 in 2010 and 210,000 in 2020. Westport also grew strongly, more than doubling from 60,000 to 140,000, with most of the increase happening after 2010. In contrast, Eastbay saw only a small rise from 95,000 to 110,000 between 2000 and 2010 before falling to 90,000 in 2020.

Overall, public transport became more popular in two of the cities, whereas Eastbay was the only city where passenger numbers ended lower than at the start.`,
  },
  {
    id: "writing-intermediate-t2-1", level: "intermediate", task: 2, title: "Languages at primary school",
    timeLimitSec: 1200, minWords: 150,
    prompt: "Some people think children should start learning a foreign language at primary school. To what extent do you agree or disagree? Give reasons for your answer and include relevant examples. Write at least 150 words.",
    model: `I strongly agree that children should begin learning a foreign language in primary school. Firstly, young children learn languages more naturally than adults. Their brains are flexible, and they can copy new sounds easily, which helps them to develop good pronunciation. For example, many children in Scandinavian countries start English very early and speak it fluently by the time they finish school.

Secondly, learning another language improves general skills such as memory and concentration, and it makes children more open to other cultures. This is valuable in a world where people often work with colleagues from different countries.

However, there are some challenges. Schools need well-trained teachers, and lessons must be fun rather than stressful, otherwise children may lose interest. In addition, the foreign language should not replace important subjects like reading and maths.

In conclusion, I believe that early language learning brings many benefits, as long as it is well organised and enjoyable for the children.`,
  },
  {
    id: "writing-intermediate-t2-2", level: "intermediate", task: 2, title: "Working from home",
    timeLimitSec: 1200, minWords: 150,
    prompt: "Many people now work from home. What are the advantages and disadvantages of this? Give reasons for your answer and include relevant examples. Write at least 150 words.",
    model: `Working from home has become common, and it brings both advantages and disadvantages. The main advantage is flexibility. Employees save time and money because they do not have to commute, and they can organise their day around family needs. Many people also say that they can concentrate better in a quiet home than in a busy office. In addition, companies can save money on office space.

On the other hand, there are several problems. Some workers feel lonely because they rarely meet colleagues, and it can be difficult to separate work from private life when the kitchen table is also the desk. Teamwork may also suffer, since explaining ideas online takes more time than talking face to face. Furthermore, not everyone has a suitable workspace or a fast internet connection.

In conclusion, the best solution is a mixture of both: a few days at home and a few days in the office. This way, employees enjoy flexibility without losing contact with their team.`,
  },

  /* ---------- Upper-Intermediate ---------- */
  {
    id: "writing-upper-t1-1", level: "upper", task: 1, title: "Electricity generation by source",
    timeLimitSec: 1200, minWords: 130,
    prompt: "The table shows the sources of electricity in Country X in 1990 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 130 words.",
    data: { caption: "Electricity generation by source (%)", headers: ["Source", "1990", "2020"], rows: [["Coal", 45, 12], ["Oil", 20, 5], ["Natural gas", 18, 30], ["Nuclear", 12, 18], ["Renewables", 5, 35]] },
    model: `The table illustrates the proportion of electricity that Country X generated from five sources in 1990 and 2020. The most striking change is the shift away from fossil fuels. Coal, which supplied 45 percent of electricity in 1990, fell sharply to just 12 percent, and oil declined from 20 to 5 percent. By contrast, renewable energy grew dramatically from only 5 percent to 35 percent, making it the largest source in 2020. Natural gas and nuclear power also increased their share, rising from 18 to 30 percent and from 12 to 18 percent respectively.

Overall, coal and oil together provided 65 percent of the electricity in 1990 but only 17 percent three decades later, whereas the three other sources combined rose from 35 to 83 percent, reflecting a fundamental change in the country's energy policy.`,
  },
  {
    id: "writing-upper-t1-2", level: "upper", task: 1, title: "International students",
    timeLimitSec: 1200, minWords: 130,
    prompt: "The table shows the number of international students, in thousands, in four countries. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 130 words.",
    data: { caption: "International students (thousands)", headers: ["Country", "2005", "2015", "2020"], rows: [["Australia", 180, 300, 420], ["Canada", 90, 220, 350], ["Germany", 200, 250, 260], ["Japan", 120, 140, 120]] },
    model: `The table shows the number of international students, in thousands, who studied in four countries in 2005, 2015 and 2020. Australia and Canada experienced the fastest growth. Australia's total rose from 180,000 to 420,000, while Canada's almost quadrupled from 90,000 to 350,000. Germany, which attracted the most students in 2005 with 200,000, grew only modestly to 260,000 and was overtaken by both of these countries. Japan was the exception, with a slight rise from 120,000 to 140,000 in 2015 before returning to its original level of 120,000 in 2020.

Overall, the table shows a clear trend towards Australia and Canada, whereas Germany and Japan remained relatively stable. It is also worth noting that Germany's lead in 2005 had disappeared completely within fifteen years.`,
  },
  {
    id: "writing-upper-t2-1", level: "upper", task: 2, title: "Public transport vs roads",
    timeLimitSec: 1800, minWords: 200,
    prompt: "Some people believe that governments should spend more money on public transport than on building new roads. To what extent do you agree or disagree? Give reasons for your answer and include relevant examples. Write at least 200 words.",
    model: `I largely agree that governments should give priority to public transport rather than building new roads. The main reason is that public transport is a more efficient way of moving large numbers of people. A single train or bus can replace dozens of private cars, which reduces traffic jams and shortens journey times. Cities that have invested heavily in metro systems, such as Tokyo and Singapore, show that this approach keeps the streets relatively free even though the population is large.

A second advantage is environmental. Cars are a major source of air pollution and carbon emissions, whereas electric trains and buses produce far less per passenger. Moreover, good public transport is fairer, because people who cannot afford a car, including students and older people, can still travel to work, education and health care.

Nevertheless, roads should not be completely neglected. In rural areas, where populations are small and spread out, buses and trains are often not practical, and well-maintained roads are essential for emergency services and the delivery of goods.

In conclusion, although a balanced budget is necessary, I believe that investment in public transport offers greater long-term benefits for society and the environment than expanding the road network.`,
  },
  {
    id: "writing-upper-t2-2", level: "upper", task: 2, title: "Social media and relationships",
    timeLimitSec: 1800, minWords: 200,
    prompt: "Some people think social media has improved communication, while others think it has damaged relationships. Discuss both views and give your own opinion. Write at least 200 words.",
    model: `Opinions differ on whether social media has improved communication or damaged relationships. Supporters argue that it has made it easier than ever to stay in touch. People can send messages and photos instantly, and families who live in different countries can see each other every day through video calls. Social networks also allow people with shared interests to find one another, which can reduce isolation, especially for those living in remote areas.

On the other hand, critics claim that online contact often replaces real conversation. Many people spend dinner looking at their phones instead of talking, and short messages and emojis rarely express feelings as clearly as a face-to-face discussion. In addition, young users may compare themselves with the carefully selected pictures of others, which can harm their confidence and lead to anxiety.

In my view, social media is a useful tool whose effect depends on how it is used. If people treat it as a way to support real friendships rather than to replace them, it can strengthen relationships. In conclusion, schools and parents should teach young people to use it responsibly, and they should make sure that there is always time for direct personal contact. This balanced approach would benefit everyone.`,
  },

  /* ---------- Advanced ---------- */
  {
    id: "writing-advanced-t1-1", level: "advanced", task: 1, title: "Household waste recycling",
    timeLimitSec: 1200, minWords: 150,
    prompt: "The table shows the percentage of household waste that was recycled in five countries. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
    data: { caption: "Household waste recycled (%)", headers: ["Country", "2000", "2010", "2020"], rows: [["Germany", 48, 62, 67], ["South Korea", 20, 45, 60], ["United Kingdom", 12, 35, 46], ["Italy", 15, 30, 50], ["Greece", 5, 15, 18]] },
    model: `The table compares the percentage of household waste that was recycled in five countries in 2000, 2010 and 2020. Every country increased its recycling rate over the period, although the extent of the improvement varied considerably. Germany led in all three years, rising from 48 percent to 67 percent, but its growth was relatively modest compared with that of South Korea, whose rate tripled from 20 to 60 percent and which therefore almost caught up with Germany by 2020. Italy and the United Kingdom followed a similar pattern, with Italy increasing from 15 to 50 percent and the UK from 12 to 46 percent, most of it before 2010 in the UK's case. Greece, by contrast, made the least progress, reaching only 18 percent in 2020 from a starting point of 5 percent.

Overall, the ratio between the best and the worst performer fell sharply, although the absolute gap widened slightly from 43 to 49 percentage points.`,
  },
  {
    id: "writing-advanced-t1-2", level: "advanced", task: 1, title: "Working conditions",
    timeLimitSec: 1200, minWords: 150,
    prompt: "The table gives information about working conditions in five countries. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
    data: { caption: "Working conditions", headers: ["Country", "Weekly hours", "Paid leave (days)", "Flexible hours (%)"], rows: [["Netherlands", 30, 25, 62], ["Germany", 34, 30, 45], ["United States", 38, 10, 38], ["Japan", 40, 18, 22], ["Mexico", 42, 12, 15]] },
    model: `The table presents data on working conditions in five countries: average weekly working hours, annual paid leave and the percentage of employees who have flexible hours. The Netherlands offers the most favourable conditions overall, with the shortest working week at 30 hours and the highest proportion of flexible workers at 62 percent, together with 25 days of paid leave. Germany has the most generous paid leave, at 30 days, and relatively short hours of 34 per week. At the other end of the scale, Mexico has the longest working week at 42 hours, only 12 days of leave and just 15 percent of employees with flexible hours. The United States is notable for having by far the fewest paid leave days (10) despite having mid-range hours of 38, while Japan combines long hours (40) with limited flexibility (22 percent).

In general, countries with shorter working weeks tend to offer both more leave and greater flexibility, although the United States is an exception to this pattern.`,
  },
  {
    id: "writing-advanced-t2-1", level: "advanced", task: 2, title: "Crime and punishment",
    timeLimitSec: 2400, minWords: 250,
    prompt: "Some argue that longer prison sentences are the best way to reduce crime. Others believe that education and job training are more effective. Discuss both views and give your own opinion. Write at least 250 words.",
    model: `Crime is a serious concern in every society, and there is considerable debate about how best to reduce it. While some people support tougher punishments, others believe that investing in education and training is the better approach. I will discuss both views before explaining why I favour the second.

Those who support longer prison sentences argue that harsh punishment deters potential offenders. If the consequences of a crime are severe, people may think twice before breaking the law. In addition, keeping dangerous criminals in prison protects the public for a longer period, since they cannot reoffend while they are locked up. This argument is particularly strong in cases of violent crime, where public safety is the priority.

However, the evidence for deterrence is weaker than it appears. Many offenders do not expect to be caught, so the length of a sentence has little influence on their decisions. Moreover, prisons often fail to rehabilitate people, and long sentences can make it harder for former prisoners to find work, which in turn increases the risk that they return to crime. By contrast, education and job training address the underlying causes of offending, such as poverty and a lack of opportunities. Programmes in some Scandinavian countries, where prisoners learn a trade, have achieved much lower rates of reoffending than systems focused on punishment alone.

In conclusion, although long sentences have a role for the most dangerous offenders, I believe that education and job training are more effective in the long term because they prevent crime rather than only punishing it.`,
  },
  {
    id: "writing-advanced-t2-2", level: "advanced", task: 2, title: "An ageing population",
    timeLimitSec: 2400, minWords: 250,
    prompt: "In many countries people are living longer than ever before. What problems does this cause, and what solutions can you suggest? Write at least 250 words.",
    model: `Thanks to improvements in medicine and living standards, life expectancy has risen in most countries. Although this is a positive development, it creates serious challenges for society. This essay will outline the main problems and suggest some practical solutions.

The most obvious problem is the pressure on public finances. As the proportion of older people grows, governments must pay for more pensions and health care, while the number of working adults who pay taxes becomes relatively smaller. In Japan and several European countries, this imbalance is already forcing governments to cut benefits or raise taxes. A second problem is the need for long-term care. Many older people need help with daily activities, yet families are smaller and often live far apart, so there are not enough carers.

Several measures could help. First, governments could raise the retirement age gradually and encourage flexible or part-time work, so that older people who are willing and able can continue to contribute. Second, investment in preventive health care, such as regular screening and exercise programmes, would keep people healthier for longer and reduce the cost of treatment. Finally, communities could develop local support networks, for example volunteer visiting schemes and affordable day-care centres, which would ease the burden on families while giving older people company and a sense of purpose.

In conclusion, an ageing population puts pressure on both budgets and care systems, but with careful planning, flexible employment and a focus on prevention, these problems can be managed effectively without harming younger generations.`,
  },

  /* ---------- IELTS Preparation ---------- */
  {
    id: "writing-ielts-t1-1", level: "ielts", task: 1, title: "Electric car sales",
    timeLimitSec: 1200, minWords: 150,
    prompt: "The table shows annual sales of electric cars in four regions. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
    data: { caption: "Electric car sales (thousands)", headers: ["Region", "2015", "2018", "2021", "2024"], rows: [["China", 330, 1100, 3300, 6500], ["Europe", 220, 380, 1900, 3200], ["North America", 160, 360, 630, 1500], ["Rest of world", 20, 50, 210, 700]] },
    model: `The table shows annual sales of electric cars, in thousands, in four regions between 2015 and 2024. All regions experienced continuous growth, but China dominated the market throughout. Chinese sales rose from 330,000 in 2015 to 6,500,000 in 2024, nearly twenty times higher. Europe started in second place with 220,000 and reached 3,200,000, with the fastest acceleration between 2018 and 2021, when sales jumped from 380,000 to 1,900,000. North America grew more slowly, from 160,000 to 1,500,000, and consequently trailed the two leading regions by a wide margin. The rest of the world began from a very low base of 20,000 but increased thirty-five-fold to 700,000, the largest relative increase of all.

Taken together, China and Europe accounted for the large majority of global sales at the end of the period, at roughly 82 percent of the total.`,
  },
  {
    id: "writing-ielts-t1-2", level: "ielts", task: 1, title: "University subjects",
    timeLimitSec: 1200, minWords: 150,
    prompt: "The table shows the distribution of university students across five subject areas in 2000 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
    data: { caption: "Students by subject area (%)", headers: ["Subject area", "2000", "2020"], rows: [["Humanities", 28, 14], ["Business", 22, 27], ["Natural sciences", 20, 19], ["Engineering", 18, 21], ["Medicine", 12, 19]] },
    model: `The table compares how students were distributed across five subject areas in 2000 and 2020. The most notable change was the fall in the proportion of humanities students, which halved from 28 percent to 14 percent, so that humanities went from being the most popular field to the least popular. Business, by contrast, grew from 22 to 27 percent and became the largest area in 2020. Medicine also saw a sharp rise, from 12 to 19 percent, while engineering increased more modestly from 18 to 21 percent. Natural sciences remained almost unchanged, at 20 percent in 2000 and 19 percent in 2020. Taken together, business, engineering and medicine accounted for just over half of all students in 2000 (52 percent) but for two thirds (67 percent) in 2020.

Overall, the figures suggest a clear shift away from the humanities towards more vocational and technical subjects over the twenty-year period shown in the table.`,
  },
  {
    id: "writing-ielts-t2-1", level: "ielts", task: 2, title: "Purpose of universities",
    timeLimitSec: 2400, minWords: 250,
    prompt: "Some people think that universities should focus on providing academic knowledge, while others believe they should prepare students for the workplace. Discuss both views and give your own opinion. Write at least 250 words.",
    model: `The purpose of a university education is a subject of continuing debate. Some people believe that universities should concentrate on academic knowledge, whereas others argue that they should prepare graduates directly for employment. In my opinion, a balance between the two is necessary.

Those who favour academic study claim that universities exist to advance understanding and to teach students how to think critically. A degree in history or physics, for example, develops the ability to analyse evidence and to construct arguments, skills which remain valuable whatever career a graduate eventually chooses. Moreover, because technology and the job market change rapidly, narrow job-specific training may become outdated within a few years, while a solid theoretical foundation allows graduates to adapt.

On the other hand, supporters of practical preparation point out that most students go to university in order to find good jobs. If courses ignore the skills that employers need, such as teamwork, communication and the use of professional software, graduates may struggle to compete in the labour market. Work placements and projects with real companies can bridge this gap and also increase students' motivation.

In my view, universities should combine both aims. Academic theory should provide the core of every degree, but it should be complemented with internships, practical projects and training in transferable skills. In this way, graduates would be both intellectually capable and ready for the workplace. In conclusion, rather than choosing one purpose over the other, universities should integrate them so that graduates and employers benefit fully from both.`,
  },
  {
    id: "writing-ielts-t2-2", level: "ielts", task: 2, title: "Automation and jobs",
    timeLimitSec: 2400, minWords: 250,
    prompt: "Automation and artificial intelligence will soon replace most human workers. To what extent do you agree or disagree? Give reasons for your answer and include relevant examples. Write at least 250 words.",
    model: `It is often claimed that automation and artificial intelligence will make most human workers unnecessary. While I accept that these technologies will transform the labour market, I disagree that they will replace the majority of employees.

It is true that many routine tasks are already being automated. Factories use robots for assembly, and software now handles data entry, simple customer enquiries and even parts of legal and financial analysis. As these systems improve, some jobs will inevitably disappear, and workers in roles based on repetitive tasks are most at risk. Governments and employers therefore need to take this seriously and provide retraining.

However, history suggests that technology tends to change work rather than eliminate it. The introduction of computers removed many clerical positions, but it also created entirely new professions, from web developers to data analysts. Furthermore, there are many abilities that machines still find difficult to match, including creativity, empathy and complex judgement in unpredictable situations. Teachers, nurses, social workers and managers rely on these qualities, and customers often prefer to deal with a real person in such areas. In practice, most workers will probably use these tools to become more productive rather than being replaced by them.

In conclusion, automation will certainly eliminate some jobs and reshape many others, but I do not believe that it will make most human workers unnecessary. The key challenge for society is to manage the transition fairly through education and retraining. In the long run, societies that invest in people will benefit most from new technology.`,
  },
];

/* Speaking: je Niveau 2 Sets (Part 1: kurze Fragen, Part 2: Cue Card, Part 3: Diskussion) */
const IELTS_SPEAKING = [
  {
    id: "speaking-beginner-1", level: "beginner", title: "Home and family",
    part1: { topic: "Home", questions: ["Where do you live?", "Who do you live with?", "What is your favourite room in your home? Why?", "What do you usually do in the evenings?"] },
    part2: {
      prompt: "Describe a person in your family you like.",
      points: ["who the person is", "how often you see this person", "what you do together", "and explain why you like this person"],
      sample: `I would like to talk about my sister, Laura. She is twenty-five years old and she works as a nurse. I see her about once a week, usually on Sunday. We often cook dinner together and then we watch a film. Sometimes we go for a walk in the park. I like my sister because she is kind and funny. She always listens to me when I have a problem, and she gives me good advice. Also, she makes me laugh a lot. I think she is my best friend as well as my sister.`,
    },
    part3: { topic: "Family and friends", questions: ["Why is family important for people?", "Do you think friends are as important as family?", "How do families in your country spend time together?"] },
  },
  {
    id: "speaking-beginner-2", level: "beginner", title: "Food",
    part1: { topic: "Food", questions: ["What food do you like most?", "Do you cook at home?", "What did you eat yesterday?", "Do you prefer eating at home or in a restaurant?"] },
    part2: {
      prompt: "Describe a meal you enjoyed.",
      points: ["where you had the meal", "who you were with", "what you ate", "and explain why you enjoyed it"],
      sample: `I want to talk about a meal I had on my birthday last year. We went to a small Italian restaurant near my home. I was with my parents and two friends. I ate pizza with cheese and tomatoes, and for dessert I had a big chocolate cake. The food was very good and the restaurant was warm and friendly. I enjoyed the meal because everyone was happy and we talked and laughed for a long time. It was one of the best evenings of the year.`,
    },
    part3: { topic: "Healthy eating", questions: ["Do people eat healthy food today?", "Why do some people like fast food?", "How can children learn to eat well?"] },
  },
  {
    id: "speaking-intermediate-1", level: "intermediate", title: "Work, study and skills",
    part1: { topic: "Work or study", questions: ["Do you work or are you a student?", "Why did you choose this job or subject?", "What do you like most about it?", "Would you like to change it in the future?"] },
    part2: {
      prompt: "Describe a skill you would like to learn.",
      points: ["what the skill is", "why you want to learn it", "how you could learn it", "and explain how it would help you"],
      sample: `A skill I would really like to learn is playing the piano. I have always loved listening to piano music, but I never had the chance to take lessons when I was a child. I would like to learn it because I think it would help me relax after a stressful day at work. There are many ways to learn: I could take lessons with a teacher once a week, or I could use an app and watch videos online. I would probably start with a teacher, because it is important to learn the basics correctly. In the future, I hope I could play my favourite songs for my family, and it would also improve my concentration and memory.`,
    },
    part3: { topic: "Education and skills", questions: ["Do you think schools teach useful skills?", "Is it better to learn skills online or in a classroom?", "How will the skills that employers want change in the future?"] },
  },
  {
    id: "speaking-intermediate-2", level: "intermediate", title: "Travel",
    part1: { topic: "Travel", questions: ["Do you like travelling?", "What was the last place you visited?", "Do you prefer travelling alone or with other people?", "What is the most beautiful place in your country?"] },
    part2: {
      prompt: "Describe a journey you remember well.",
      points: ["where you went", "how you travelled", "what happened during the journey", "and explain why you remember it"],
      sample: `I would like to describe a train journey I made through the mountains two years ago. I travelled from Munich to Italy with my best friend. The journey took about seven hours, and we sat next to the window the whole time. The views were amazing: there were snow-covered mountains, small villages and deep green lakes. Unfortunately, our train was delayed for an hour, but we used the time to talk and eat sandwiches. I remember this trip so well because it was the first time I travelled abroad without my family, and I felt very independent and happy.`,
    },
    part3: { topic: "Tourism", questions: ["How has tourism changed in your country?", "Are there any problems caused by tourists?", "Do you think people will travel more or less in the future?"] },
  },
  {
    id: "speaking-upper-1", level: "upper", title: "Technology",
    part1: { topic: "Technology", questions: ["How often do you use a computer or a smartphone?", "Which technology could you not live without?", "Do you think technology makes life easier?", "Did you learn to use technology at school or by yourself?"] },
    part2: {
      prompt: "Describe a useful app or website that you use.",
      points: ["what it is", "how you found out about it", "how you use it", "and explain why it is useful for you"],
      sample: `I would like to talk about a language-learning app that I use almost every day. A colleague recommended it to me about a year ago, and I downloaded it straight away. I mainly use it on the bus to work, where I spend about fifteen minutes doing short exercises. The app is useful because it adapts to my level and reminds me to practise regularly, which is something I used to struggle with. Another advantage is that I can learn at my own pace without feeling embarrassed about making mistakes. As a result, my vocabulary has improved noticeably, and I feel much more confident when I speak English.`,
    },
    part3: { topic: "Technology and society", questions: ["How has technology changed the way people work?", "Do you think people depend too much on technology?", "What are the risks of sharing personal information online?"] },
  },
  {
    id: "speaking-upper-2", level: "upper", title: "Nature and environment",
    part1: { topic: "Environment", questions: ["Do you do anything to protect the environment?", "Is the area where you live clean?", "Do you recycle?", "Which environmental problem worries you most?"] },
    part2: {
      prompt: "Describe a place in nature that you like.",
      points: ["where it is", "how you found out about it", "what you can do there", "and explain why you like it"],
      sample: `I would like to describe a small lake in the forest about an hour from my town. I first found out about it from a friend who goes hiking there regularly. You can walk around the lake in about forty minutes, and in summer you can also swim or have a picnic on the shore. What I like most about the place is the silence: there are very few visitors, so you only hear birds and the wind in the trees. It helps me to forget about work and relax completely. Whenever I feel stressed, I go there for a few hours, and I always come back feeling refreshed.`,
    },
    part3: { topic: "Responsibility", questions: ["Who is more responsible for protecting the environment, individuals or governments?", "Do you think people will change their habits in the future?", "How can schools teach children about the environment?"] },
  },
  {
    id: "speaking-advanced-1", level: "advanced", title: "Media and reading",
    part1: { topic: "Reading and news", questions: ["How often do you read books or the news?", "Do you prefer paper or digital texts?", "Has the way you get your news changed in recent years?", "How much do you trust what you read online?"] },
    part2: {
      prompt: "Describe a book or an article that influenced you.",
      points: ["what it was", "when you read it", "what it was about", "and explain how it influenced you"],
      sample: `One article that really influenced me was about the benefits of sleep, which I read about three years ago. It explained how a lack of sleep affects concentration, mood and even long-term health. To be honest, I had always believed that staying up late to work was a sign of dedication, but the research it described completely changed my mind. Since then, I have made a conscious effort to go to bed at a regular time, and I have noticed a clear difference in my energy levels. What impressed me most was how the author combined scientific evidence with practical advice, which made it easy to apply the ideas in my own life.`,
    },
    part3: { topic: "Media and information", questions: ["Why do you think people believe false information online?", "Should governments control what is published on the internet?", "How might the news industry change over the next twenty years?"] },
  },
  {
    id: "speaking-advanced-2", level: "advanced", title: "Helping others",
    part1: { topic: "Cities and community", questions: ["Do you enjoy living in a city?", "What is public transport like in your area?", "How has your hometown changed over the years?", "Would you like to live abroad one day?"] },
    part2: {
      prompt: "Describe a time when you helped someone.",
      points: ["who you helped", "how you helped them", "why they needed help", "and explain how you felt about it"],
      sample: `I would like to talk about a time when I helped an elderly neighbour who had broken her wrist. She lived alone and found it very difficult to do everyday things such as shopping and cooking. After I heard about the accident from another neighbour, I offered to bring her groceries twice a week and sometimes cooked a simple meal for her. It was not a big effort for me, but it clearly meant a lot to her. I felt extremely satisfied afterwards, because I realised that small acts of kindness can make a real difference, and we have stayed in touch ever since.`,
    },
    part3: { topic: "Community", questions: ["Why do some people volunteer while others do not?", "Should helping others be taught in schools?", "Is community spirit declining in modern cities?"] },
  },
  {
    id: "speaking-ielts-1", level: "ielts", title: "Achievement and success",
    part1: { topic: "Free time", questions: ["What do you do in your free time?", "Has the way you spend your free time changed in recent years?", "Do you prefer relaxing or active hobbies?", "Is it important for people to have hobbies?"] },
    part2: {
      prompt: "Describe an achievement you are proud of.",
      points: ["what it was", "when it happened", "what difficulties you faced", "and explain why you are proud of it"],
      sample: `One achievement I am particularly proud of is finishing a half marathon last spring. I had never been a keen runner, so at the beginning I could barely run for ten minutes without stopping. I followed a training plan for four months, and the hardest part was staying motivated during the winter, when it was dark and cold in the mornings. On the day of the race, I was extremely nervous, but the atmosphere was fantastic and I managed to finish in just under two hours. I am proud of it not because of the time, but because it showed me that I can reach a goal if I am patient and consistent.`,
    },
    part3: { topic: "Success and ambition", questions: ["How do people in your country define success?", "Is ambition always a good thing?", "Do you think failure is important for personal development?", "How does the pressure to succeed affect young people?"] },
  },
  {
    id: "speaking-ielts-2", level: "ielts", title: "Decisions that change lives",
    part1: { topic: "Health and lifestyle", questions: ["How do you keep fit?", "Do you think you eat healthily?", "How do you deal with stress?", "Do you think people in your country get enough sleep?"] },
    part2: {
      prompt: "Describe a decision you made that changed your life.",
      points: ["what the decision was", "when you made it", "how you made it", "and explain how it changed your life"],
      sample: `A decision that changed my life was moving to another city to study engineering, about six years ago. At the time I was very comfortable at home, so leaving my family and friends was a difficult step. I made the decision after weighing up the pros and cons with my parents and talking to a few people who had already studied there. Looking back, it was the best choice I could have made. I became much more independent, I met people from many different backgrounds, and I discovered a field that I am genuinely passionate about. It also taught me that stepping out of my comfort zone, although uncomfortable, often leads to the most valuable experiences.`,
    },
    part3: { topic: "Decision-making", questions: ["Do people make better decisions alone or in groups?", "How has the amount of choice available to people changed in recent decades?", "Should schools teach children how to make decisions?"] },
  },
];

/* Bewertungskriterien (Selbsteinschätzung). Beschreibungen = eigene Kurzfassungen auf Deutsch. */
const IELTS_CRITERIA = {
  writing: [
    {
      id: "ta", label: "Task Achievement / Response",
      hint: "Hast du alle Teile der Aufgabe beantwortet (Task 1: Überblick + Kerndaten, Task 2: klare Position + Beispiele)?",
      descriptors: {
        4: "Aufgabe nur teilweise erfüllt, wichtige Punkte fehlen, Position unklar.",
        5: "Aufgabe grundsätzlich bearbeitet, aber Ideen oder Daten dünn oder ungenau.",
        6: "Alle Teile behandelt, Ideen teils nicht ausreichend entwickelt.",
        7: "Aufgabe klar erfüllt, Überblick/Position klar, Ideen gut entwickelt.",
        8: "Aufgabe vollständig und gut erweitert, relevante und gut gestützte Ideen.",
        9: "Aufgabe vollständig, sehr gut entwickelt und präzise belegt.",
      },
    },
    {
      id: "cc", label: "Coherence and Cohesion",
      hint: "Ist der Text logisch gegliedert (Absätze) und gut verknüpft, ohne Verbindungswörter mechanisch zu wiederholen?",
      descriptors: {
        4: "Ordnung unklar, wenige Verbindungswörter, Absätze fehlen oder passen nicht.",
        5: "Grundstruktur erkennbar, Verbindungen ungenau oder mechanisch.",
        6: "Insgesamt klar gegliedert, Verbindungen vorhanden, aber teils mechanisch.",
        7: "Logische Gliederung, abwechslungsreiche Verbindungen, klare Absätze.",
        8: "Sehr gut gegliedert, natürliche Verbindungen, sinnvolle Absätze.",
        9: "Mühelos lesbar, Struktur und Verknüpfungen nahezu perfekt.",
      },
    },
    {
      id: "lr", label: "Lexical Resource",
      hint: "Wie vielfältig und passend ist dein Wortschatz? Gibt es Wiederholungen oder Fehler bei Wortwahl und Schreibung?",
      descriptors: {
        4: "Sehr begrenzter Wortschatz, häufige Wiederholungen und Fehler.",
        5: "Begrenzter, aber ausreichender Wortschatz, merkliche Fehler bei der Wortwahl.",
        6: "Ausreichender Wortschatz, gelegentlich ungenaue Wortwahl oder Schreibung.",
        7: "Breiter Wortschatz, einzelne feste Wendungen, seltene Fehler.",
        8: "Sehr breiter, präziser Wortschatz, kaum Fehler.",
        9: "Natürlich, präzise und vielfältig, praktisch fehlerfrei.",
      },
    },
    {
      id: "gra", label: "Grammatical Range and Accuracy",
      hint: "Verwendest du einfache und komplexe Sätze (Nebensätze, Passiv …) und wie viele Grammatikfehler bleiben?",
      descriptors: {
        4: "Fast nur einfache Sätze, viele Fehler, die das Verständnis stören.",
        5: "Einfache Sätze meist korrekt, komplexe Sätze oft fehlerhaft.",
        6: "Mix aus einfachen und komplexen Sätzen, einige Fehler ohne Verständnisproblem.",
        7: "Vielfältige komplexe Strukturen, meist fehlerfreie Sätze.",
        8: "Große Bandbreite, überwiegend fehlerfreie Sätze, nur selten Ausrutscher.",
        9: "Volle Bandbreite, praktisch fehlerfrei.",
      },
    },
  ],
  speaking: [
    {
      id: "fc", label: "Fluency and Coherence",
      hint: "Konntest du flüssig und zusammenhängend sprechen, ohne lange Pausen? Hast du Antworten ausgebaut?",
      descriptors: {
        4: "Viele Pausen, sehr kurze Antworten, schwer zu folgen.",
        5: "Spricht oft stockend, einfache Verbindungen, Selbstkorrekturen.",
        6: "Längere Antworten, gelegentliche Pausen oder Wiederholungen.",
        7: "Spricht flüssig, Pausen eher beim Inhalt als bei der Sprache.",
        8: "Sehr flüssig, Gedanken werden natürlich entwickelt.",
        9: "Mühelos flüssig und vollständig zusammenhängend.",
      },
    },
    {
      id: "lr", label: "Lexical Resource",
      hint: "Hattest du genug Wörter für das Thema? Konntest du Lücken umschreiben?",
      descriptors: {
        4: "Sehr einfacher Wortschatz, Themen schnell erschöpft.",
        5: "Alltagswortschatz, Umschreibungen gelingen teilweise.",
        6: "Ausreichend Wortschatz, umschreibt meist erfolgreich.",
        7: "Flexibler Wortschatz, auch Redewendungen, gelegentlich unpräzise.",
        8: "Präzise und idiomatisch, selten Fehler.",
        9: "Vollständig flexibel und präzise.",
      },
    },
    {
      id: "gra", label: "Grammatical Range and Accuracy",
      hint: "Hast du verschiedene Zeitformen und Nebensätze benutzt – und wie oft haben Fehler gestört?",
      descriptors: {
        4: "Meist einfache Sätze, häufige Fehler.",
        5: "Einfache Sätze gelingen, komplexe selten fehlerfrei.",
        6: "Mix aus Strukturen, Fehler stören selten.",
        7: "Viele komplexe Strukturen, meist korrekt.",
        8: "Breites Spektrum, nur seltene Fehler.",
        9: "Volle Bandbreite, präzise.",
      },
    },
    {
      id: "pr", label: "Pronunciation",
      hint: "Höre dir deine Aufnahme an: Wie verständlich sind Aussprache, Betonung und Satzmelodie?",
      descriptors: {
        4: "Aussprache oft schwer verständlich.",
        5: "Insgesamt verständlich, einzelne Laute oder Betonungen fallen auf.",
        6: "Meist klar, Akzent kann stören, einzelne Fehler.",
        7: "Klar verständlich, gute Betonung und Intonation.",
        8: "Sehr klar, natürliche Betonung, kaum Fehler.",
        9: "Mühelos verständlich, natürliche Intonation.",
      },
    },
  ],
};

/* Kurze Lerntipps je Kriterium (werden im Ergebnis beim schwächsten Kriterium angezeigt) */
const IELTS_TIPS = {
  "writing.ta": "Beantworte wirklich alle Teile der Aufgabe: Task 1 braucht einen Überblick plus Kerndaten, Task 2 eine klare Position, die du in jedem Absatz mit Beispielen stützt.",
  "writing.cc": "Plane vier Absätze (Einleitung, zwei Hauptteile, Schluss) und nutze Verbindungswörter wie however, moreover, as a result – aber nicht in jedem Satz.",
  "writing.lr": "Sammle Synonyme und feste Wortverbindungen und vermeide Wiederholungen; lerne neue Wörter immer im ganzen Satz.",
  "writing.gra": "Mische einfache und komplexe Sätze (Nebensätze, Passiv, Bedingungssätze) und lies deinen Text am Ende gezielt auf Zeiten und Artikel durch.",
  "speaking.fc": "Antworte in zwei bis drei Sätzen statt nur mit Ja/Nein und überbrücke Denkpausen mit Wendungen wie „well“, „let me think“ oder „actually“.",
  "speaking.lr": "Lerne Themenwortschätze und übe Umschreibungen („it’s a kind of …“, „something that …“), damit dir fehlende Wörter nicht den Redefluss stoppen.",
  "speaking.gra": "Benutze bewusst verschiedene Zeitformen und Nebensätze (because, although, which) und sprich in vollständigen Sätzen.",
  "speaking.pr": "Höre deine Aufnahmen an, achte auf Wortbetonung und Satzmelodie und sprich lieber etwas langsamer und deutlicher.",
};
