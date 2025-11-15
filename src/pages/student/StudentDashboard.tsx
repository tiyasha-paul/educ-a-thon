import { StudentNavbar } from '@/components/StudentNavbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QuizGenerator } from '@/components/QuizGenerator';
import { ActivityHeatmap } from '@/components/ActivityHeatmap';
import { getActivityStreak, recordActivity } from '@/services/activityTracker';
import { 
  analyzeLearnerPerformance, 
  getRecommendedVideos,
  type AdaptiveLearningInsights 
} from '@/services/personalizedRecommendations';
import { getWeakAreas } from '@/services/quizResults';
import { type YouTubeVideo } from '@/services/youtube';
import { 
  Target, 
  Clock, 
  Award, 
  AlertCircle,
  BookOpen,
  Zap,
  Video,
  PlayCircle,
  Lightbulb,
  Brain,
  BarChart3,
} from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showQuiz, setShowQuiz] = useState(false);
  const [streak, setStreak] = useState(0);
  const [insights, setInsights] = useState<AdaptiveLearningInsights | null>(null);
  const [recommendedVideos, setRecommendedVideos] = useState<Map<string, YouTubeVideo[]>>(new Map());
  const [loadingVideos, setLoadingVideos] = useState(false);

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
    
    // Load personalized insights
    loadPersonalizedInsights();
    
    // Listen for activity updates
    const handleActivityUpdate = () => {
      setStreak(getActivityStreak());
    };
    
    // Listen for quiz completion to refresh recommendations
    const handleQuizComplete = () => {
      loadPersonalizedInsights();
    };
    
    window.addEventListener('activity-updated', handleActivityUpdate);
    window.addEventListener('quiz-completed', handleQuizComplete);
    
    return () => {
      window.removeEventListener('activity-updated', handleActivityUpdate);
      window.removeEventListener('quiz-completed', handleQuizComplete);
    };
  }, []);

  const loadPersonalizedInsights = async () => {
    const adaptiveInsights = analyzeLearnerPerformance();
    setInsights(adaptiveInsights);

    // Load recommended videos for weak areas
    const weakAreas = getWeakAreas();
    if (weakAreas.length > 0) {
      setLoadingVideos(true);
      try {
        const videoMap = await getRecommendedVideos(weakAreas, 6);
        setRecommendedVideos(videoMap);
      } catch (error) {
        console.error('Error loading recommended videos:', error);
      } finally {
        setLoadingVideos(false);
      }
    }
  };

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

          {/* Adaptive Learning Insights Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Adaptive Insights
              </CardTitle>
              <CardDescription>AI-powered personalized recommendations</CardDescription>
            </CardHeader>
            <CardContent>
              {insights ? (
                <div className="space-y-3">
                  <div className="p-3 bg-accent/10 rounded-lg">
                    <p className="text-sm font-medium flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      Recommended Difficulty
                    </p>
                    <p className="text-sm text-muted-foreground capitalize mt-1">
                      {insights.recommendedDifficulty} level
                    </p>
                  </div>
                  <div className="p-3 bg-accent/10 rounded-lg">
                    <p className="text-sm font-medium flex items-center gap-2">
                      <Zap className="h-4 w-4" />
                      Learning Pace
                    </p>
                    <p className="text-sm text-muted-foreground capitalize mt-1">
                      {insights.learningPace} pace
                    </p>
                  </div>
                  <div className="p-3 bg-accent/10 rounded-lg">
                    <p className="text-sm font-medium flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Daily Study Goal
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {insights.studyPlan.dailyGoal} minutes
                    </p>
                  </div>
                  {insights.focusAreas.length > 0 && (
                    <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg">
                      <p className="text-sm font-medium flex items-center gap-2 text-red-700 dark:text-red-400">
                        <AlertCircle className="h-4 w-4" />
                        Focus Areas
                      </p>
                      <p className="text-xs text-red-600 dark:text-red-300 mt-1">
                        {insights.focusAreas.slice(0, 2).join(', ')}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-sm text-muted-foreground">
                  Take a quiz to get personalized insights
                </div>
              )}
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

        {/* Personalized Recommendations Section */}
        {insights && insights.recommendations.length > 0 && (
          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5" />
                  Personalized Recommendations
                </CardTitle>
                <CardDescription>
                  Hyper-personalized content based on your quiz performance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {insights.recommendations.slice(0, 4).map((rec, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border ${
                        rec.priority === 'high'
                          ? 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/20'
                          : 'border-border bg-accent/5'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {rec.type === 'video' && <Video className="h-4 w-4 text-primary" />}
                          {rec.type === 'practice' && <Target className="h-4 w-4 text-primary" />}
                          {rec.type === 'review' && <BookOpen className="h-4 w-4 text-primary" />}
                          {rec.type === 'study_plan' && <BarChart3 className="h-4 w-4 text-primary" />}
                          <h4 className="font-semibold text-sm">{rec.title}</h4>
                        </div>
                        <Badge
                          variant={rec.priority === 'high' ? 'destructive' : 'secondary'}
                          className="text-xs"
                        >
                          {rec.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          {rec.subject && (
                            <span className="flex items-center gap-1">
                              <BookOpen className="h-3 w-3" />
                              {rec.subject}
                            </span>
                          )}
                          {rec.estimatedTime && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {rec.estimatedTime}
                            </span>
                          )}
                        </div>
                        {rec.actionUrl && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(rec.actionUrl!)}
                          >
                            Start
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* YouTube Video Recommendations Section */}
        {recommendedVideos.size > 0 && (
          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlayCircle className="h-5 w-5" />
                  Recommended YouTube Videos
                </CardTitle>
                <CardDescription>
                  Personalized video suggestions based on your weak areas
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loadingVideos ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Loading recommended videos...
                  </div>
                ) : (
                  <div className="space-y-6">
                    {Array.from(recommendedVideos.entries()).map(([key, videos]) => {
                      const [subject, topic] = key.split('::');
                      return (
                        <div key={key} className="space-y-3">
                          <div className="flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 text-red-500" />
                            <h4 className="font-semibold">
                              {topic} ({subject})
                            </h4>
                            <Badge variant="destructive" className="text-xs">
                              Weak Area
                            </Badge>
                          </div>
                          <div className="grid md:grid-cols-2 gap-4">
                            {videos.map((video) => (
                              <div
                                key={video.id.videoId}
                                className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                              >
                                <div className="relative aspect-video bg-muted">
                                  <img
                                    src={video.snippet.thumbnails.medium.url}
                                    alt={video.snippet.title}
                                    className="w-full h-full object-cover"
                                  />
                                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition-colors">
                                    <a
                                      href={`https://www.youtube.com/watch?v=${video.id.videoId}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-white hover:scale-110 transition-transform"
                                    >
                                      <PlayCircle className="h-12 w-12" />
                                    </a>
                                  </div>
                                </div>
                                <div className="p-3">
                                  <h5 className="font-medium text-sm line-clamp-2 mb-1">
                                    {video.snippet.title}
                                  </h5>
                                  <p className="text-xs text-muted-foreground line-clamp-1">
                                    {video.snippet.channelTitle}
                                  </p>
                                  <a
                                    href={`https://www.youtube.com/watch?v=${video.id.videoId}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-primary hover:underline mt-2 inline-block"
                                  >
                                    Watch on YouTube →
                                  </a>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Study Plan Card */}
        {insights && insights.studyPlan.focusSubjects.length > 0 && (
          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Your Personalized Study Plan
                </CardTitle>
                <CardDescription>
                  Customized based on your performance analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="p-4 bg-accent/10 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="h-4 w-4 text-primary" />
                      <span className="font-semibold text-sm">Daily Goal</span>
                    </div>
                    <p className="text-2xl font-bold">{insights.studyPlan.dailyGoal}</p>
                    <p className="text-xs text-muted-foreground">minutes per day</p>
                  </div>
                  <div className="p-4 bg-accent/10 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Target className="h-4 w-4 text-primary" />
                      <span className="font-semibold text-sm">Weekly Goal</span>
                    </div>
                    <p className="text-2xl font-bold">{insights.studyPlan.weeklyGoal}</p>
                    <p className="text-xs text-muted-foreground">quizzes per week</p>
                  </div>
                  <div className="p-4 bg-accent/10 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <BookOpen className="h-4 w-4 text-primary" />
                      <span className="font-semibold text-sm">Focus Subjects</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {insights.studyPlan.focusSubjects.map((subject) => (
                        <Badge key={subject} variant="secondary" className="text-xs">
                          {subject}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
                {insights.strengths.length > 0 && (
                  <div className="mt-4 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <p className="text-sm font-medium flex items-center gap-2 text-green-700 dark:text-green-400 mb-2">
                      <Award className="h-4 w-4" />
                      Your Strengths
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {insights.strengths.map((strength) => (
                        <Badge key={strength} variant="outline" className="text-xs border-green-300 dark:border-green-700 text-green-700 dark:text-green-400">
                          {strength}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Activity Heatmap - Full Width */}
        <div className="mt-6">
          <ActivityHeatmap />
        </div>
      </main>

      {showQuiz && <QuizGenerator onClose={() => setShowQuiz(false)} />}
    </div>
  );
}
