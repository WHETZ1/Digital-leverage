import React from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const SWMSTab = ({ swmsList, deleteSWMS, setShowSWMSModal }) => {
  
  const downloadPDF = async (swmsId, projectName) => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/swms/${swmsId}/pdf`, {
        responseType: 'blob'
      });
      
      // Create a blob URL and trigger download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `SWMS_${projectName.replace(/[^a-zA-Z0-9]/g, '_')}_${swmsId.substring(0, 8)}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download PDF. Please try again.');
    }
  };

  return (
    <div className="tab-content active">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight italic">
            Safe Work Method Statements
          </h2>
          <p className="text-slate-500 text-sm mt-2">
            Create and manage SWMS documents for compliance and safety
          </p>
        </div>
        <button 
          onClick={() => setShowSWMSModal(true)}
          className="no-print bg-orange-600 text-white px-8 py-3 rounded-xl font-black hover:bg-orange-500 transition-all shadow-xl shadow-orange-500/10"
          data-testid="create-swms-button"
        >
          + CREATE SWMS
        </button>
      </div>

      {swmsList.length === 0 ? (
        <div className="py-24 text-center border-2 border-dashed border-slate-800 rounded-3xl text-slate-700 uppercase font-bold">
          No SWMS documents found. Click '+ CREATE SWMS' to begin.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {swmsList.map(swms => (
            <div 
              key={swms.id}
              className="bg-slate-900 border-l-4 border-orange-500 p-8 rounded-[2.5rem] relative group hover:shadow-xl transition-all"
              data-testid={`swms-card-${swms.id}`}
            >
              <button 
                onClick={() => deleteSWMS(swms.id)}
                className="no-print absolute top-6 right-6 text-slate-700 hover:text-red-500 transition-all"
                data-testid={`delete-swms-${swms.id}`}
              >
                ✕
              </button>
              
              <div className="mb-4">
                <span className="text-[9px] font-black px-3 py-1.5 bg-orange-500/20 text-orange-400 rounded-full uppercase">
                  Safety Document
                </span>
              </div>

              <h4 className="text-xl font-bold text-white mb-2 uppercase">
                {swms.project_name}
              </h4>
              
              <div className="space-y-2 text-sm text-slate-400">
                <div className="flex items-start gap-2">
                  <span className="text-slate-600">📍</span>
                  <span>{swms.site_address}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-slate-600">📅</span>
                  <span>{swms.date}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-slate-600">👷</span>
                  <span>{swms.supervisor}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-slate-600">⚠️</span>
                  <span className="text-orange-400 font-bold">
                    {swms.hazards?.length || 0} Hazard{swms.hazards?.length !== 1 ? 's' : ''} Identified
                  </span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800">
                <button 
                  onClick={() => {
                    const url = `${process.env.REACT_APP_BACKEND_URL}/api/swms/${swms.id}/pdf`;
                    window.open(url, '_blank');
                  }}
                  className="w-full bg-slate-800 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  📄 DOWNLOAD PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-12 bg-orange-900/10 border border-orange-500/20 p-8 rounded-[2.5rem]">
        <h3 className="text-orange-400 font-black mb-4 uppercase tracking-widest text-sm">
          🛡️ About SWMS
        </h3>
        <div className="text-slate-400 text-sm space-y-2">
          <p>
            <strong className="text-white">Safe Work Method Statements (SWMS)</strong> are legally required in Australia 
            for high-risk construction work.
          </p>
          <p>
            A SWMS documents high-risk activities, identifies hazards, assesses risks, 
            and outlines control measures to eliminate or minimize those risks.
          </p>
          <p className="text-orange-400 font-bold">
            ⚠️ Required for: Working at heights, Electrical work, Excavation, Demolition, 
            Confined spaces, and more.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SWMSTab;
