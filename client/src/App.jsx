import { lazy, Suspense, useEffect } from 'react';
import Loader from './components/Loader';
import { Routes, Route, Navigate, Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { isNative } from './services/platform';
import { onNotificationOpened } from './services/notifications';
import { useAuth } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import BottomNav from './components/layout/BottomNav';
import Footer from './components/layout/Footer';
import { Empty } from './components/ui';
import Home from './pages/Home';

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const LearnHome = lazy(() => import('./pages/learn/LearnHome'));
const QaidaPage = lazy(() => import('./pages/learn/QaidaPage'));
const TajweedPage = lazy(() => import('./pages/learn/TajweedPage'));
const DuasPage = lazy(() => import('./pages/learn/DuasPage'));
const NamazPage = lazy(() => import('./pages/learn/NamazPage'));
const BackupPage = lazy(() => import('./pages/BackupPage'));
const HadithHome = lazy(() => import('./pages/hadith/HadithHome'));
const HadithBook = lazy(() => import('./pages/hadith/HadithBook'));
const HadithSection = lazy(() => import('./pages/hadith/HadithSection'));
const SavedHadith = lazy(() => import('./pages/hadith/SavedHadith'));
const ChallengesPage = lazy(() => import('./pages/ChallengesPage'));
const AzkaarPage = lazy(() => import('./pages/learn/AzkaarPage'));
const JanazaPage = lazy(() => import('./pages/learn/JanazaPage'));
const QuranHome = lazy(() => import('./pages/quran/QuranHome'));
const SurahPage = lazy(() => import('./pages/quran/SurahPage'));
const PageReader = lazy(() => import('./pages/quran/PageReader'));
const HifzHome = lazy(() => import('./pages/hifz/HifzHome'));
const NewLog = lazy(() => import('./pages/hifz/NewLog'));
const MistakesPage = lazy(() => import('./pages/hifz/MistakesPage'));
const StudentDashboard = lazy(() => import('./pages/dashboard/StudentDashboard'));
const TeacherDashboard = lazy(() => import('./pages/dashboard/TeacherDashboard'));
const ParentDashboard = lazy(() => import('./pages/dashboard/ParentDashboard'));
const SearchPage = lazy(() => import('./pages/quran/SearchPage'));
const BookmarksPage = lazy(() => import('./pages/quran/BookmarksPage'));
const PrayerPage = lazy(() => import('./pages/prayer/PrayerPage'));
const QiblaPage = lazy(() => import('./pages/prayer/QiblaPage'));
const CalendarPage = lazy(() => import('./pages/prayer/CalendarPage'));
const RamadanPage = lazy(() => import('./pages/prayer/RamadanPage'));
const StoriesPage = lazy(() => import('./pages/stories/StoriesPage'));
const StoryPage = lazy(() => import('./pages/stories/StoryPage'));
const NamesPage = lazy(() => import('./pages/learn/NamesPage'));
const QazaPage = lazy(() => import('./pages/prayer/QazaPage'));
const QuizPage = lazy(() => import('./pages/quran/QuizPage'));
const NightPage = lazy(() => import('./pages/prayer/NightPage'));
const SalahPage = lazy(() => import('./pages/prayer/SalahPage'));
const GuidesHome = lazy(() => import('./pages/learn/GuidesHome'));
const GuidePage = lazy(() => import('./pages/learn/GuidePage'));
const SeerahPage = lazy(() => import('./pages/learn/SeerahPage'));
const MyDuasPage = lazy(() => import('./pages/learn/MyDuasPage'));
const HifzTestPage = lazy(() => import('./pages/hifz/HifzTestPage'));
const RevisionPage = lazy(() => import('./pages/hifz/RevisionPage'));
const MorePage = lazy(() => import('./pages/MorePage'));
const ToolsPage = lazy(() => import('./pages/ToolsPage'));
const SourcesPage = lazy(() => import('./pages/SourcesPage'));
const KidsHome = lazy(() => import('./pages/kids/KidsHome'));
const KidsLetters = lazy(() => import('./pages/kids/KidsLetters'));
const KidsSurahs = lazy(() => import('./pages/kids/KidsSurahs'));
const KidsDuas = lazy(() => import('./pages/kids/KidsDuas'));
const KidsMatch = lazy(() => import('./pages/kids/KidsMatch'));
const KidsCount = lazy(() => import('./pages/kids/KidsCount'));
const KidsRewards = lazy(() => import('./pages/kids/KidsRewards'));
const KidsShell = lazy(() => import('./components/kids/KidsShell'));
const DownloadsPage = lazy(() => import('./pages/quran/DownloadsPage'));
const KhatamPage = lazy(() => import('./pages/quran/KhatamPage'));
const ZakatPage = lazy(() => import('./pages/prayer/ZakatPage'));
const TasbeehPage = lazy(() => import('./pages/prayer/TasbeehPage'));

function PageLoader() {
  return <Loader />;
}

function PrivateRoute({ role }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return <Outlet />;
}

function NotFound() {
  const { t } = useTranslation();
  return (
    <Empty title={t('Page not found')}>
      <Link to="/" className="btn primary">{t('Go home')}</Link>
    </Empty>
  );
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  // Tapping a reminder opens the page it is about
  const navigate = useNavigate();
  useEffect(() => {
    if (!isNative) return;
    const listener = onNotificationOpened(navigate);
    return () => { listener.then((handle) => handle.remove()); };
  }, [navigate]);

  return (
    <div className="app">
      <Navbar />
      <main>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/learn" element={<LearnHome />} />
            <Route path="/learn/qaida" element={<QaidaPage />} />
            <Route path="/learn/tajweed" element={<TajweedPage />} />
            <Route path="/learn/duas" element={<DuasPage />} />
            <Route path="/learn/namaz" element={<NamazPage />} />
            <Route path="/backup" element={<BackupPage />} />
            <Route path="/hadith" element={<HadithHome />} />
            <Route path="/hadith/saved" element={<SavedHadith />} />
            <Route path="/hadith/:book" element={<HadithBook />} />
            <Route path="/hadith/:book/:section" element={<HadithSection />} />
            <Route path="/challenges" element={<ChallengesPage />} />
            <Route path="/azkaar" element={<AzkaarPage />} />
            <Route path="/learn/janaza" element={<JanazaPage />} />

            <Route path="/quran" element={<QuranHome />} />
            <Route path="/quran/search" element={<SearchPage />} />
            <Route path="/quran/bookmarks" element={<BookmarksPage />} />
            <Route path="/quran/khatam" element={<KhatamPage />} />
            <Route path="/quran/page/:n" element={<PageReader />} />
            <Route path="/quran/:surahNum" element={<SurahPage />} />

            <Route path="/prayer" element={<PrayerPage />} />
            <Route path="/qibla" element={<QiblaPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/ramadan" element={<RamadanPage />} />
            <Route path="/stories" element={<StoriesPage />} />
            <Route path="/names" element={<NamesPage />} />
            <Route path="/qaza" element={<QazaPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/night" element={<NightPage />} />
            <Route path="/salah" element={<SalahPage />} />
            <Route path="/guides" element={<GuidesHome />} />
            <Route path="/guides/:id" element={<GuidePage />} />
            <Route path="/seerah" element={<SeerahPage />} />
            <Route path="/my-duas" element={<MyDuasPage />} />
            <Route path="/hifz-test" element={<HifzTestPage />} />
            <Route path="/hifz-revision" element={<RevisionPage />} />
            <Route path="/more" element={<MorePage />} />
            <Route path="/tools" element={<ToolsPage />} />
            <Route path="/sources" element={<SourcesPage />} />
            <Route element={<KidsShell />}>
              <Route path="/kids" element={<KidsHome />} />
              <Route path="/kids/letters" element={<KidsLetters />} />
              <Route path="/kids/surahs" element={<KidsSurahs />} />
              <Route path="/kids/surahs/:n" element={<KidsSurahs />} />
              <Route path="/kids/duas" element={<KidsDuas />} />
              <Route path="/kids/match" element={<KidsMatch />} />
              <Route path="/kids/count" element={<KidsCount />} />
              <Route path="/kids/rewards" element={<KidsRewards />} />
            </Route>
            <Route path="/downloads" element={<DownloadsPage />} />
            <Route path="/stories/:id" element={<StoryPage />} />
            <Route path="/zakat" element={<ZakatPage />} />
            <Route path="/tasbeeh" element={<TasbeehPage />} />

            <Route element={<PrivateRoute />}>
              <Route path="/hifz" element={<HifzHome />} />
              <Route path="/hifz/new-log" element={<NewLog />} />
              <Route path="/hifz/mistakes" element={<MistakesPage />} />
            </Route>
            <Route element={<PrivateRoute role="student" />}>
              <Route path="/dashboard" element={<StudentDashboard />} />
            </Route>
            <Route element={<PrivateRoute role="teacher" />}>
              <Route path="/teacher" element={<TeacherDashboard />} />
            </Route>
            <Route element={<PrivateRoute role="parent" />}>
              <Route path="/parent" element={<ParentDashboard />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
