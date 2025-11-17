
import React from 'react';

interface ApiKeySelectorProps {
    isApiKeySelected: boolean;
    onSelectKey: () => void;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ isApiKeySelected, onSelectKey }) => {
    if (isApiKeySelected) {
        return null;
    }

    return (
        <div className="absolute inset-0 bg-gray-900 bg-opacity-80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center max-w-md">
                <div className="text-yellow-400 w-16 h-16 mx-auto mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0-10.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.75h-.152c-3.196 0-6.1-1.249-8.25-3.286Zm0 13.036h.008v.008H12v-.008Z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold mb-2 text-white">API Key Required</h2>
                <p className="text-gray-400 mb-6">
                    This feature uses Veo video generation, which requires you to select an API key. Your key is stored locally and securely.
                </p>
                <button
                    onClick={onSelectKey}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50"
                >
                    Select API Key
                </button>
                 <p className="text-xs text-gray-500 mt-4">
                    For information on billing, please visit {' '}
                    <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">
                        ai.google.dev/gemini-api/docs/billing
                    </a>.
                </p>
            </div>
        </div>
    );
};

export default ApiKeySelector;
