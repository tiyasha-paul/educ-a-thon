import { StudentNavbar } from '@/components/StudentNavbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QuizGenerator } from '@/components/QuizGenerator';
import { ActivityHeatmap } from '@/components/ActivityHeatmap';
import { getActivityStreak, recordActivity } from '@/services/activityTracker';

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showQuiz, setShowQuiz] = useState(false);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    // Record dashboard view activity (once per day)
    const today = new Date().toISOString().split('T')[0];
    const lastDashboardView = localStorage.getItem(`dashboard_view_${today}`);
    if (!lastDashboardView) {
      recordActivity('practice_viewed'); // Using practice_viewed as general activity
      localStorage.setItem(`dashboard_view_${today}`, 'true');
    }
    
    // Update streak from activity tracker
    const currentStreak = getActivityStreak();
    setStreak(currentStreak);
    
    // Listen for activity updates
    const handleActivityUpdate = () => {
      setStreak(getActivityStreak());
    };
    
    window.addEventListener('activity-updated', handleActivityUpdate);
    
    return () => {
      window.removeEventListener('activity-updated', handleActivityUpdate);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <StudentNavbar />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Welcome back, Student!
          </h1>
          <p className="text-muted-foreground">
            Here's your personalized learning dashboard
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Learning Progress Card */}
          <Card>
            <CardHeader>
              <CardTitle>Learning Progress</CardTitle>
              <CardDescription>Your overall mastery</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Mathematics</span>
                    <span className="text-sm text-muted-foreground">75%</span>
                  </div>
                  <Progress value={75} />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Physics</span>
                    <span className="text-sm text-muted-foreground">60%</span>
                  </div>
                  <Progress value={60} />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Chemistry</span>
                    <span className="text-sm text-muted-foreground">85%</span>
                  </div>
                  <Progress value={85} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Today's Goals Card */}
          <Card>
            <CardHeader>
              <CardTitle>Today's Goals</CardTitle>
              <CardDescription>3 of 5 completed</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                <li className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-green-500" />
                  <span className="text-sm">Complete Algebra Quiz</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-green-500" />
                  <span className="text-sm">Watch Physics Video</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-green-500" />
                  <span className="text-sm">Review Flashcards</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-gray-300" />
                  <span className="text-sm text-muted-foreground">Practice Problems</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-gray-300" />
                  <span className="text-sm text-muted-foreground">Chemistry Lab Report</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Adaptive Learning Card */}
          <Card>
            <CardHeader>
              <CardTitle>Adaptive Insights</CardTitle>
              <CardDescription>AI recommendations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 bg-accent/10 rounded-lg">
                  <p className="text-sm font-medium">Focus Area</p>
                  <p className="text-sm text-muted-foreground">
                    Quadratic equations need review
                  </p>
                </div>
                <div className="p-3 bg-accent/10 rounded-lg">
                  <p className="text-sm font-medium">Difficulty Level</p>
                  <p className="text-sm text-muted-foreground">
                    Currently at intermediate
                  </p>
                </div>
                <div className="p-3 bg-accent/10 rounded-lg">
                  <p className="text-sm font-medium">Study Time</p>
                  <p className="text-sm text-muted-foreground">
                    2.5 hours today
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Streak Card */}
          <Card>
            <CardHeader>
              <CardTitle>Learning Streak</CardTitle>
              <CardDescription>Keep it up!</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-5xl font-bold text-primary mb-2">{streak}</div>
                <p className="text-sm text-muted-foreground">Days in a row</p>
              </div>
            </CardContent>
          </Card>

          {/* XP Card */}
          <Card>
            <CardHeader>
              <CardTitle>Experience Points</CardTitle>
              <CardDescription>Level up!</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Level 12</span>
                  <span className="text-sm text-muted-foreground">2,450 / 3,000 XP</span>
                </div>
                <Progress value={(2450 / 3000) * 100} />
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions Card */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>What would you like to do?</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => setShowQuiz(true)}
                  className="p-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
                >
                  Take Quiz
                </button>
                <button 
                  onClick={() => navigate('/student/learning')}
                  className="p-3 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors text-sm font-medium"
                >
                  Watch Video
                </button>
                <button 
                  onClick={() => navigate('/student/study-notes')}
                  className="p-3 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors text-sm font-medium"
                >
                  Study Notes
                </button>
                <button 
                  onClick={() => navigate('/student/practice')}
                  className="p-3 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors text-sm font-medium"
                >
                  Practice
                </button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Activity Heatmap - Full Width */}
        <div className="mt-6">
          <ActivityHeatmap />
        </div>
      </main>

      {showQuiz && <QuizGenerator onClose={() => setShowQuiz(false)} />}
    </div>
  );
}
