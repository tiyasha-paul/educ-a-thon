import { useEffect, useMemo, useRef, useState } from 'react';
import { StudentNavbar } from '@/components/StudentNavbar';
import { useAuth } from '@/contexts/AuthContext';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

const learningModes = [
  { value: 'video', label: 'Video' },
  { value: 'text', label: 'Text' },
  { value: 'podcast', label: 'Podcast' },
];

export default function StudentProfile() {
  const { user, userRole } = useAuth();
  const { toast } = useToast();
  const [autoSave, setAutoSave] = useState(true);
  const [saving, setSaving] = useState(false);
  const didMount = useRef(false);

  const [profile, setProfile] = useState(() => ({
    fullName: user?.user_metadata?.full_name ?? 'Adaptive Learner',
    email: user?.email ?? 'student@example.com',
    role: userRole ?? 'student',
    branch: 'Computer Science - AI Track',
    year: '3rd Year / Semester 5',
    phone: '+1 (555) 123-4567',
    joinDate: 'Jan 15, 2024',
    lastActive: new Date().toLocaleString(),
    bio: 'Curious mind obsessed with adaptive mastery and building human-first AI.',
    github: 'https://github.com/adaptive-learner',
    linkedin: 'https://linkedin.com/in/adaptive-learner',
    learningMode: 'video',
  }));

  const masteryData = useMemo(
    () => [
      { label: 'Core Concepts', value: 82 },
      { label: 'Applied Labs', value: 67 },
      { label: 'Capstone Readiness', value: 45 },
    ],
    []
  );

  const conceptBreakdown = useMemo(
    () => [
      { concept: 'Data Structures', mastery: 'Advanced' },
      { concept: 'ML Fundamentals', mastery: 'Intermediate' },
      { concept: 'Systems Design', mastery: 'Beginner' },
    ],
    []
  );

  const quizHistory = useMemo(
    () => [
      { title: 'Graph Theory Sprint', accuracy: '93%', difficulty: 'Hard', time: '6m 40s' },
      { title: 'AI Foundation Drill', accuracy: '88%', difficulty: 'Medium', time: '5m 12s' },
      { title: 'Math Refresher', accuracy: '96%', difficulty: 'Easy', time: '3m 20s' },
    ],
    []
  );

  const videoHistory = useMemo(
    () => [
      { title: 'Attention Is All You Need', lastWatched: '2h ago', playlist: 'Deep Learning Sprint' },
      { title: 'Optimizing Study Flow', lastWatched: '1d ago', playlist: 'Productivity Stack' },
      { title: 'Career AMA: ML Roles', lastWatched: '3d ago', playlist: 'Career Boosters' },
    ],
    []
  );

  const achievements = useMemo(
    () => [
      { name: 'Consistency Champ', description: '15-day learning streak', color: 'bg-amber-200 text-amber-900' },
      { name: 'Quiz Ace', description: '5 flawless quizzes', color: 'bg-indigo-200 text-indigo-900' },
      { name: 'Mentor Ally', description: 'Helped 3 peers this week', color: 'bg-emerald-200 text-emerald-900' },
    ],
    []
  );

  const mentorSummary = {
    batch: 'AI Launchpad ' + new Date().getFullYear(),
    studentCount: 42,
    alerts: 6,
    atRisk: 4,
    interactions: [
      { name: 'Priya S.', action: 'Requested project feedback' },
      { name: 'Rahul K.', action: 'Flagged burnout risk' },
      { name: 'Team Delta', action: 'Shared milestone update' },
    ],
  };

  const jobInsights = {
    applied: 8,
    saved: 12,
    recommended: 5,
    lastApplied: 'Nov 10, 2025',
  };

  useEffect(() => {
    if (!autoSave) return;
    if (!didMount.current) {
      didMount.current = true;
      return;
    }

    setSaving(true);
    const id = setTimeout(() => {
      setSaving(false);
      toast({
        title: 'Profile synced',
        description: 'Your latest updates are now live.',
      });
    }, 600);

    return () => clearTimeout(id);
  }, [profile, autoSave, toast]);

  const handleProfileChange = (key: string, value: string) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const handleManualSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast({
        title: 'Profile saved',
        description: 'Changes are secured successfully.',
      });
    }, 600);
  };

  return (
    <div className="min-h-screen bg-background">
      <StudentNavbar />
      <main className="container mx-auto px-4 py-8 space-y-8">
        <header className="space-y-2">
          <p className="text-sm uppercase tracking-wide text-muted-foreground">👤 Profile Command Center</p>
          <h1 className="text-3xl font-semibold text-foreground">Hey {profile.fullName.split(' ')[0]}, keep the momentum alive!</h1>
          <p className="text-muted-foreground">
            Edit details, track learning, monitor achievements, and stay job-ready — all powered by real-time adaptive signals.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Profile Overview</CardTitle>
                <CardDescription>Live view of your learner identity</CardDescription>
              </div>
              <span className={cn('text-xs font-medium px-3 py-1 rounded-full', userRole === 'mentor' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800')}>
                {userRole === 'mentor' ? 'Mentor' : 'Student'}
              </span>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={`https://api.dicebear.com/7.x/thumbs/svg?seed=${profile.fullName}`} alt={profile.fullName} />
                  <AvatarFallback>{profile.fullName.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1">
                  <h2 className="text-2xl font-semibold">{profile.fullName}</h2>
                  <p className="text-sm text-muted-foreground">{profile.email}</p>
                  <p className="text-sm text-muted-foreground">Member since {profile.joinDate}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <Button variant="outline" size="sm" onClick={handleManualSave} disabled={saving}>
                    {saving ? 'Saving…' : 'Save changes'}
                  </Button>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Switch id="autosave" checked={autoSave} onCheckedChange={setAutoSave} />
                    <Label htmlFor="autosave">Auto-sync</Label>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Branch / Stream</p>
                  <p className="text-base">{profile.branch}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Year / Semester</p>
                  <p className="text-base">{profile.year}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Phone Number</p>
                  <p className="text-base">{profile.phone}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Last Active</p>
                  <p className="text-base">{profile.lastActive}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Live Achievements</CardTitle>
              <CardDescription>Your gamified growth trail</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">XP Earned</p>
                <p className="text-2xl font-bold">4,920 XP</p>
                <Progress value={72} className="mt-2" />
                <p className="text-xs text-muted-foreground mt-1">Level 14 · 820 XP to unlock Mentor Shadow badge</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {achievements.map((badge) => (
                  <Badge key={badge.name} variant="secondary" className={cn('px-3 py-1 text-xs', badge.color)}>
                    {badge.name}
                  </Badge>
                ))}
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Streak days</p>
                  <p className="text-xl font-semibold">18</p>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Leaderboard rank</p>
                  <p className="text-xl font-semibold">#07</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Learning Statistics</CardTitle>
              <CardDescription>Mastery, difficulty trends, focus signals</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                {masteryData.map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-sm font-medium">
                      <span>{item.label}</span>
                      <span>{item.value}%</span>
                    </div>
                    <Progress value={item.value} />
                  </div>
                ))}
              </div>
              <Separator />
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Overall mastery</p>
                  <p className="text-lg font-semibold">76%</p>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Difficulty trend</p>
                  <p className="text-lg font-semibold text-emerald-600">Rising</p>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Focus concept</p>
                  <p className="text-lg font-semibold">Dynamic Programming</p>
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Concept summary</p>
                {conceptBreakdown.map((concept) => (
                  <div key={concept.concept} className="flex items-center justify-between rounded-md border px-3 py-2">
                    <span className="text-sm font-medium">{concept.concept}</span>
                    <Badge variant="outline">{concept.mastery}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Study & Quiz Insights</CardTitle>
              <CardDescription>Time on task and accuracy trends</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Study hours</p>
                  <p className="text-lg font-semibold">142h</p>
                  <p className="text-xs text-emerald-600">+8h this week</p>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Weekly activity</p>
                  <p className="text-lg font-semibold">5 days</p>
                  <p className="text-xs text-muted-foreground">Most active: Wed</p>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Fastest quiz</p>
                  <p className="text-lg font-semibold">02:35</p>
                  <p className="text-xs text-muted-foreground">Adaptive Algebra</p>
                </div>
              </div>
              <Separator />
              <div>
                <p className="text-sm font-medium mb-3">Recent quiz performance</p>
                <div className="space-y-3">
                  {quizHistory.map((quiz) => (
                    <div key={quiz.title} className="rounded-lg border p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{quiz.title}</p>
                          <p className="text-xs text-muted-foreground">Avg difficulty: {quiz.difficulty}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold">{quiz.accuracy}</p>
                          <p className="text-xs text-muted-foreground">{quiz.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Video Watch History</CardTitle>
              <CardDescription>Resume where you left off</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-72 pr-4">
                <div className="space-y-4">
                  {videoHistory.map((video) => (
                    <div key={video.title} className="rounded-lg border p-3">
                      <p className="font-medium">{video.title}</p>
                      <p className="text-sm text-muted-foreground">{video.playlist}</p>
                      <p className="text-xs text-muted-foreground mt-1">Last watched {video.lastWatched}</p>
                      <Button size="sm" variant="secondary" className="mt-3 w-full">
                        Continue watching
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {userRole === 'mentor' ? (
            <Card>
              <CardHeader>
                <CardTitle>Mentor Summary</CardTitle>
                <CardDescription>Active batches and alerts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">Batch handled</p>
                    <p className="text-lg font-semibold">{mentorSummary.batch}</p>
                  </div>
                  <div className="rounded-lg border bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">Students</p>
                    <p className="text-lg font-semibold">{mentorSummary.studentCount}</p>
                  </div>
                  <div className="rounded-lg border bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">Alerts</p>
                    <p className="text-lg font-semibold text-amber-600">{mentorSummary.alerts}</p>
                  </div>
                  <div className="rounded-lg border bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">At risk</p>
                    <p className="text-lg font-semibold text-rose-600">{mentorSummary.atRisk}</p>
                  </div>
                </div>
                <Separator />
                <div className="space-y-3">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">Recent interactions</p>
                  {mentorSummary.interactions.map((item) => (
                    <div key={item.name} className="rounded-md border px-3 py-2">
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.action}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Job Application Summary</CardTitle>
                <CardDescription>Track applications and recommendations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">Applied</p>
                    <p className="text-2xl font-semibold">{jobInsights.applied}</p>
                  </div>
                  <div className="rounded-lg border bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">Saved jobs</p>
                    <p className="text-2xl font-semibold">{jobInsights.saved}</p>
                  </div>
                  <div className="rounded-lg border bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">Recommended</p>
                    <p className="text-2xl font-semibold">{jobInsights.recommended}</p>
                  </div>
                  <div className="rounded-lg border bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">Last application</p>
                    <p className="text-base font-semibold">{jobInsights.lastApplied}</p>
                  </div>
                </div>
                <Button variant="secondary" className="w-full">
                  View job board
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Editable Fields</CardTitle>
            <CardDescription>Update personal info, bio, and social links</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" value={profile.fullName} onChange={(e) => handleProfileChange('fullName', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone number</Label>
                <Input id="phone" value={profile.phone} onChange={(e) => handleProfileChange('phone', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="branch">Stream / Branch</Label>
                <Input id="branch" value={profile.branch} onChange={(e) => handleProfileChange('branch', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="year">Year / Semester</Label>
                <Input id="year" value={profile.year} onChange={(e) => handleProfileChange('year', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="github">GitHub</Label>
                <Input id="github" value={profile.github} onChange={(e) => handleProfileChange('github', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="linkedin">LinkedIn</Label>
                <Input id="linkedin" value={profile.linkedin} onChange={(e) => handleProfileChange('linkedin', e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bio">Bio / About</Label>
              <Textarea id="bio" rows={4} value={profile.bio} onChange={(e) => handleProfileChange('bio', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Preferred learning mode</Label>
              <Select value={profile.learningMode} onValueChange={(value) => handleProfileChange('learningMode', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent>
                  {learningModes.map((mode) => (
                    <SelectItem key={mode.value} value={mode.value}>
                      {mode.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={handleManualSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save profile'}
              </Button>
              <Button variant="outline">Upload new photo</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profile Intelligence Statement</CardTitle>
            <CardDescription>Purpose of this adaptive profile hub</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              The Profile Section allows users to view/edit personal details, track learning progress, monitor quiz performance, manage job application
              insights, maintain achievements, and visualize real-time statistics tailored to their role ({userRole === 'mentor' ? 'Mentor' : 'Student'}).
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}


