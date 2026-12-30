const YouTubeAccountDetails = ({ profileImageUrl, title, subscriberCount, videoCount, viewCount, description }) => {
    return (
      <div className="flex flex-col items-center bg-white rounded-lg shadow-lg p-5 max-w-[400px] mx-auto mb-5">
        {/* Profile Image */}
        <div className="w-32 h-32 bg-gray-100 rounded-full overflow-hidden mb-4">
          <img src={profileImageUrl} alt={title} className="w-full h-full object-cover" />
        </div>
  
        {/* Channel Name */}
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">{title}</h2>
  
        {/* Subscriber Count */}
        <p className="text-gray-500 text-sm mb-2">
          <span className="font-bold text-gray-700">{subscriberCount}</span> Subscribers
        </p>
  
        {/* Video & View Count */}
        <div className="flex justify-between w-full mb-4 text-sm text-gray-500">
          <p><span className="font-bold">{videoCount}</span> Videos</p>
          <p><span className="font-bold">{viewCount}</span> Views</p>
        </div>
  
        {/* Description */}
        {description && (
          <p className="text-gray-600 text-center text-sm">{description}</p>
        )}
      </div>
    );
  };
  
  export default YouTubeAccountDetails;
  