'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';

interface SEOContent {
  title: string;
  description: string;
  tags: string[];
  hashtags: string[];
  thumbnailPrompt: string;
}

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [category, setCategory] = useState('tech');
  const [language, setLanguage] = useState('English');
  const [monetization, setMonetization] = useState(true);
  const [privacyStatus, setPrivacyStatus] = useState('public');
  const [scheduleTime, setScheduleTime] = useState('');
  const [seoContent, setSeoContent] = useState<SEOContent | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('authenticated') === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const handleGoogleAuth = async () => {
    try {
      const response = await fetch('/api/auth/google');
      const data = await response.json();
      window.location.href = data.authUrl;
    } catch (error) {
      setError('Failed to initiate authentication');
    }
  };

  const handleVideoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setVideoFile(file);
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/generate-seo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          category,
          language,
        }),
      });

      if (!response.ok) throw new Error('Failed to generate SEO');

      const data = await response.json();
      setSeoContent(data);
    } catch (error) {
      setError('Failed to generate SEO content');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async () => {
    if (!videoFile || !seoContent) return;

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('video', videoFile);
      formData.append('title', seoContent.title);
      formData.append('description', seoContent.description + '\n\n' + seoContent.hashtags.join(' '));
      formData.append('tags', JSON.stringify(seoContent.tags));
      formData.append('category', category);
      formData.append('monetization', monetization.toString());
      formData.append('privacyStatus', privacyStatus);
      if (scheduleTime) {
        formData.append('scheduleTime', new Date(scheduleTime).toISOString());
      }

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const result = await response.json();
      setUploadResult(result);
    } catch (error: any) {
      setError(error.message || 'Failed to upload video');
    } finally {
      setUploading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-600 to-purple-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="mb-6">
            <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">YouTube Upload Agent</h1>
            <p className="text-gray-600">Automated SEO-optimized video uploads</p>
          </div>
          <button
            onClick={handleGoogleAuth}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span>Connect Google Account</span>
          </button>
        </div>
      </div>
    );
  }

  if (uploadResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500 to-blue-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Upload Complete!</h2>
            <p className="text-gray-600">Your video has been successfully uploaded to YouTube</p>
          </div>

          <div className="space-y-4 bg-gray-50 rounded-xl p-6">
            <div>
              <h3 className="font-semibold text-gray-700 mb-1">Video Title</h3>
              <p className="text-gray-900">{seoContent?.title}</p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-700 mb-1">Description</h3>
              <p className="text-gray-900 text-sm whitespace-pre-wrap">{seoContent?.description}</p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-700 mb-1">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {seoContent?.tags.map((tag, i) => (
                  <span key={i} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-700 mb-1">Hashtags</h3>
              <p className="text-gray-900">{seoContent?.hashtags.join(' ')}</p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-700 mb-1">Thumbnail Prompt</h3>
              <p className="text-gray-900 text-sm">{seoContent?.thumbnailPrompt}</p>
            </div>

            {scheduleTime && (
              <div>
                <h3 className="font-semibold text-gray-700 mb-1">Scheduled Publish</h3>
                <p className="text-gray-900">{format(new Date(scheduleTime), 'PPpp')}</p>
              </div>
            )}

            <div className="pt-4 border-t">
              <a
                href={uploadResult.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-center"
              >
                View on YouTube
              </a>
            </div>
          </div>

          <button
            onClick={() => {
              setUploadResult(null);
              setVideoFile(null);
              setSeoContent(null);
              setScheduleTime('');
            }}
            className="mt-4 w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Upload Another Video
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-600 p-4">
      <div className="max-w-4xl mx-auto py-8">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Upload Video to YouTube</h1>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Video File
              </label>
              <input
                type="file"
                accept="video/*"
                onChange={handleVideoSelect}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {videoFile && (
                <p className="mt-2 text-sm text-gray-600">Selected: {videoFile.name}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="tech">Tech</option>
                  <option value="gaming">Gaming</option>
                  <option value="vlog">Vlog</option>
                  <option value="tutorial">Tutorial</option>
                  <option value="shorts">Shorts</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Japanese">Japanese</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Privacy Status
                </label>
                <select
                  value={privacyStatus}
                  onChange={(e) => setPrivacyStatus(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                  <option value="unlisted">Unlisted</option>
                </select>
              </div>

              <div>
                <label className="flex items-center space-x-2 pt-8">
                  <input
                    type="checkbox"
                    checked={monetization}
                    onChange={(e) => setMonetization(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Enable Monetization</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Schedule Publish (Optional)
              </label>
              <input
                type="datetime-local"
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {loading && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                <p className="text-blue-700 font-medium">Generating SEO content...</p>
              </div>
            )}

            {seoContent && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 space-y-4">
                <h3 className="font-semibold text-green-900 text-lg">Generated SEO Content</h3>

                <div>
                  <p className="text-sm text-green-700 font-medium mb-1">Title ({seoContent.title.length} chars)</p>
                  <p className="text-gray-900">{seoContent.title}</p>
                </div>

                <div>
                  <p className="text-sm text-green-700 font-medium mb-1">Description</p>
                  <p className="text-gray-900 text-sm whitespace-pre-wrap">{seoContent.description.substring(0, 200)}...</p>
                </div>

                <div>
                  <p className="text-sm text-green-700 font-medium mb-1">Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {seoContent.tags.slice(0, 10).map((tag, i) => (
                      <span key={i} className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                        {tag}
                      </span>
                    ))}
                    {seoContent.tags.length > 10 && (
                      <span className="text-green-700 text-xs">+{seoContent.tags.length - 10} more</span>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-sm text-green-700 font-medium mb-1">Hashtags</p>
                  <p className="text-gray-900">{seoContent.hashtags.join(' ')}</p>
                </div>

                <div>
                  <p className="text-sm text-green-700 font-medium mb-1">Thumbnail Prompt</p>
                  <p className="text-gray-900 text-sm">{seoContent.thumbnailPrompt}</p>
                </div>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={!videoFile || !seoContent || uploading}
              className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors ${
                !videoFile || !seoContent || uploading
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
            >
              {uploading ? 'Uploading to YouTube...' : 'Upload to YouTube'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
