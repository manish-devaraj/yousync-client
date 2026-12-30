'use client';
import YouTubeAccountDetails from '@/components/YouTubeAccountDetails';
import { useFirebase } from '@/lib/firebase.action';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Image from 'next/image';

function Home() {
  const { user, signOut, googleAccessToken, userAccessToken } = useFirebase();
  const router = useRouter();

  const [videoDetails, setVideoDetails] = useState([]); // Video details state
  const [videoFile, setVideoFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [analyticsData, setAnalyticsData] = useState(null);

  const [channelId, setChannelId] = useState(null); 
  
  const [channelDetails, setChannelDetails] = useState({});

  useEffect(() => {
    if (!user) {
      router.push('/sign-in'); // Redirect to login if not authenticated
    }
  }, [user, router]);

  const handleFileChange = (e) => {
    setVideoFile(e.target.files[0]);
    setError('');
    setSuccessMessage('');
  };

  const uploadVideo = async () => {
    if (!videoFile) {
      alert('Please select a video file first');
      return;
    }

    if (!googleAccessToken) {
      alert('Access token not available. Please log in again.');
      return;
    }

    const formData = new FormData();
    formData.append('video', videoFile);

    setUploading(true);
    setError('');
    setSuccessMessage('');

    try {
      const response = await axios.post('http://localhost:5000/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${googleAccessToken}`,
        },
      });
      console.log('Video uploaded to YouTube:', response.data);
      setSuccessMessage('Video uploaded successfully! Video ID: ' + response.data.videoId);
      setVideoFile(null);
      document.querySelector('input[type="file"]').value = null; // Clear the input
    } catch (error) {
      console.error('Error uploading video:', error);
      if (error.response && error.response.data) {
        setError(error.response.data);
      } else {
        setError('Failed to upload video. Please try again.');
      }
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    const fetchYoutuberDetails = async () => {
      try {
        const response = await axios.get('http://localhost:5000/getyouteberdetails', {
          headers: {
            Authorization: `Bearer ${googleAccessToken}`,
          },
        });
        const channelData = response.data.channels[0];
        setChannelId(channelData.id);
        setChannelDetails({
          id: channelData.id,
          title: channelData.title,
          profileImageUrl: channelData.profileImageUrl,
          subscriberCount: channelData.subscriberCount,
          videoCount: channelData.videoCount,
          viewCount: channelData.viewCount,
          description: channelData.description,
        });
        console.log('Youtuber details:', response.data);
        // Set video details after fetching
        setVideoDetails(response.data.videos); // Assuming response structure contains a "videos" array
      } catch (error) {
        console.error('Error fetching YouTuber details:', error);
      }
    };

    if (googleAccessToken) {
      fetchYoutuberDetails();
    } else {
      alert('Token error');
    }
  }, [googleAccessToken]);

 // Fetch channel analytics data based on channel ID
 useEffect(() => {
    if (channelId && googleAccessToken) {
      const fetchChannelAnalytics = async () => {
        try {
          const response = await axios.get(`http://localhost:5000/getchannelanalytics?channelId=${channelId}`, {
            headers: {
              Authorization: `Bearer ${googleAccessToken}`,
            },
          });
          setAnalyticsData(response.data);  // Save the analytics data
          console.log('Channel analytics data:', response.data);
        } catch (error) {
          console.error('Error fetching channel analytics:', error);
        }
      };
      fetchChannelAnalytics();
    }
  }, [channelId, googleAccessToken]);

  return (
    <div className="p-5">
      <h1 className="text-3xl font-bold text-center mb-5">Upload Video to YouTube</h1>
      
      <div className="mb-5">
        <input
          type="file"
          accept="video/*"
          onChange={handleFileChange}
          className="p-2 border border-gray-300 rounded-md"
        />
        <button
          onClick={uploadVideo}
          disabled={uploading}
          className="ml-2 p-2 bg-blue-500 text-white rounded-md disabled:bg-gray-400"
        >
          {uploading ? 'Uploading...' : 'Upload Video'}
        </button>
        {error && <p className="text-red-500 mt-2">{error}</p>}
        {successMessage && <p className="text-green-500 mt-2">{successMessage}</p>}
      </div>

      {/* Sign Out Button */}
      <button
        onClick={() => signOut()}
        className="p-2 bg-red-500 text-white rounded-md"
      >
        Sign Out
      </button>

      {/* Video Details Display */}
      <div className="mt-10">
        {videoDetails.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {videoDetails.map((video) => {
              // Fallback image if thumbnail is not available
              const thumbnailUrl = video.thumbnailUrl || 'https://via.placeholder.com/150'; 

              return (
                <div
                  key={video.id}
                  className="bg-white p-5 border rounded-lg shadow-md hover:shadow-lg transition-shadow"
                >
                  <div className="mb-4">
                    {/* Thumbnail */}
                    <img
                      src={thumbnailUrl}
                      alt={video.title}
                      
                      className="w-full h-48 object-cover rounded-lg"
                    />
                  </div>
                  <h2 className="text-xl font-semibold">{video.title}</h2>
                  <p className="text-gray-600 mt-2">{video.description}</p>
                  <p className="mt-4 text-sm text-gray-500">Views: {video.viewCount}</p>
                  <p className="mt-2 text-sm text-gray-500">Likes: {video.likeCount} | Dislikes: {video.dislikeCount}</p>
                  <a
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 text-blue-600 hover:underline"
                  >
                    Watch Video
                  </a>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-600">No video details found.</p>
        )}
      </div>
    <div>
       {channelDetails && (
        <YouTubeAccountDetails
          profileImageUrl={channelDetails.profileImageUrl}
          title={channelDetails.title}
          subscriberCount={channelDetails.subscriberCount}
          videoCount={channelDetails.videoCount}
          viewCount={channelDetails.viewCount}
          description={channelDetails.description}
        />
      )}
    </div>
    </div>

  );
}

export default Home;
