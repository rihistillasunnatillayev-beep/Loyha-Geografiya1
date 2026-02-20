from flask import Flask, render_template, request, redirect, url_for, session, flash
from database import create_database, add_user, login_user, add_comment, get_user_comments, get_all_comments
import os

app = Flask(__name__)
app.secret_key = 'your_secret_key_here'

create_database()

@app.route('/')
def index():
    if 'user_id' not in session:
        return redirect(url_for('register'))
    
    comments = get_all_comments()
    user_comments = get_user_comments(session['user_id'])
    
    return render_template('index.html', 
                         username=session['username'],
                         comments=comments,
                         user_comments=user_comments)

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        username = request.form['username']
        email = request.form['email']
        password = request.form['password']
        
        user_id = add_user(username, email, password)
        if user_id:
            flash('Ro\'yxatdan o\'tdingiz! Endi login qiling.')
            return redirect(url_for('login'))
        else:
            flash('Bu foydalanuvchi nomi yoki email allaqachon mavjud!')
    
    return render_template('register.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']
        
        user = login_user(username, password)
        if user:
            session['user_id'] = user[0]
            session['username'] = user[1]
            flash('Xush kelibsiz, ' + username + '!')
            return redirect(url_for('index'))
        else:
            flash('Login yoki parol noto\'g\'ri!')
    
    return render_template('login.html')

@app.route('/logout')
def logout():
    session.clear()
    flash('Siz chiqib ketdingiz!')
    return redirect(url_for('login'))

@app.route('/add_comment', methods=['POST'])
def add_comment_route():
    if 'user_id' not in session:
        return redirect(url_for('login'))
    
    topic = request.form['topic']
    comment = request.form['comment']
    rating = request.form.get('rating', 0)
    
    add_comment(session['user_id'], topic, comment, int(rating))
    flash('Fikringiz qo\'shildi!')
    
    return redirect(url_for('index'))

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
