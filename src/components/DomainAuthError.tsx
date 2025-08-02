import React from 'react'
import { AlertTriangle, ExternalLink, Copy, CheckCircle } from 'lucide-react'

interface DomainAuthErrorProps {
  domain: string
  clientId: string
}

const DomainAuthError: React.FC<DomainAuthErrorProps> = ({ domain, clientId }) => {
  const [copied, setCopied] = React.useState(false)

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-amber-50 border border-amber-200 rounded-lg">
      <div className="flex items-start space-x-3">
        <AlertTriangle className="w-6 h-6 text-amber-600 mt-1 flex-shrink-0" />
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-amber-900 mb-3">
            Google OAuth Domain Authorization Required
          </h3>
          
          <div className="space-y-4 text-amber-800">
            <p>
              The Google OAuth client ID is not configured to allow requests from this domain. 
              You need to add this domain to the authorized origins in Google Cloud Console.
            </p>

            <div className="bg-white p-4 rounded border">
              <h4 className="font-medium mb-2">Domain to authorize:</h4>
              <div className="flex items-center space-x-2">
                <code className="bg-gray-100 px-2 py-1 rounded text-sm flex-1">
                  {domain}
                </code>
                <button
                  onClick={() => copyToClipboard(domain)}
                  className="flex items-center space-x-1 px-2 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                >
                  {copied ? <CheckCircle className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="bg-white p-4 rounded border">
              <h4 className="font-medium mb-2">Client ID:</h4>
              <div className="flex items-center space-x-2">
                <code className="bg-gray-100 px-2 py-1 rounded text-sm flex-1">
                  {clientId}
                </code>
                <button
                  onClick={() => copyToClipboard(clientId)}
                  className="flex items-center space-x-1 px-2 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                >
                  {copied ? <CheckCircle className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium">Steps to fix:</h4>
              <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>Go to <a href="https://console.developers.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center">Google Cloud Console <ExternalLink className="w-3 h-3 ml-1" /></a></li>
                <li>Navigate to <strong>APIs & Services</strong> → <strong>Credentials</strong></li>
                <li>Find and click on the OAuth 2.0 Client ID above</li>
                <li>In <strong>Authorized JavaScript origins</strong>, add the domain above</li>
                <li>Click <strong>Save</strong></li>
                <li>Wait 2-5 minutes for changes to propagate</li>
                <li>Refresh this page and try again</li>
              </ol>
            </div>

            <div className="bg-blue-50 p-3 rounded border border-blue-200">
              <p className="text-blue-800 text-sm">
                <strong>Note:</strong> If you don't have access to modify the OAuth client, 
                you'll need to create a new one with the correct authorized origins.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DomainAuthError
