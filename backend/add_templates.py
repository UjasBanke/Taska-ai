import sqlite3
import os

# Read HTML files
def read_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        return f.read()

# Connect to database
db = sqlite3.connect('taska.db')
cursor = db.cursor()


user_id = 1


templates = [
    {
        'title': 'Meal Planner',
        'description': 'Generate personalized meal plans based on diet preferences',
        'file': 'template_meal_planner.html'
    },
    {
        'title': 'Study Buddy',
        'description': 'Learn topics with AI explanations and quizzes',
        'file': 'template_study_buddy.html'
    },
    {
        'title': 'Movie Recommender',
        'description': 'Get movie recommendations based on your mood',
        'file': 'template_movie_recommender.html'
    },
    {
        'title': 'Research Summarizer',
        'description': 'Summarize research papers instantly',
        'file': 'template_research_summarizer.html'
    }
]

# Insert each template
for template in templates:
    try:
        code = read_file(template['file'])
        cursor.execute('''
            INSERT INTO apps (user_id, title, description, workflow, code, reusability, role, is_public)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            user_id,
            template['title'],
            template['description'],
            '{"type": "template"}',
            code,
            'High',
            'general',
            1  # Make them public
        ))
        print(f"✅ Added: {template['title']}")
    except Exception as e:
        print(f"❌ Error adding {template['title']}: {e}")

db.commit()
db.close()
print("\n🎉 All templates added successfully!")
