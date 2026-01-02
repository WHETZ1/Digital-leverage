import React, { useState } from 'react';
import { getTemplatesList, getTemplate } from '@/data/swmsTemplates';

const SWMSModal = ({ 
  showSWMSModal, 
  swmsForm, 
  setSwmsForm,
  createSWMS,
  setShowSWMSModal,
  resetSWMSForm,
  addWorker,
  removeWorker,
  updateWorker,
  addHighRiskActivity,
  removeHighRiskActivity,
  updateHighRiskActivity,
  addHazard,
  removeHazard,
  updateHazard,
  addControlMeasure,
  updateControlMeasure,
  removeControlMeasure,
  addPPE,
  updatePPE,
  removePPE
}) => {
  const [showTemplates, setShowTemplates] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const templates = getTemplatesList();

  if (!showSWMSModal) return null;

  const loadTemplate = (templateId) => {
    const template = getTemplate(templateId);
    if (template) {
      setSwmsForm({
        ...swmsForm,
        work_description: template.work_description,
        high_risk_activities: template.high_risk_activities,
        hazards: template.hazards,
        emergency_contacts: template.emergency_contacts,
        first_aid_location: template.first_aid_location
      });
      setSelectedTemplate(templateId);
      setShowTemplates(false);
    }
  };

  const startFromScratch = () => {
    setShowTemplates(false);
    setSelectedTemplate(null);
  };

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 z-[200] overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] w-full max-w-4xl p-10 shadow-2xl my-8">
        
        {showTemplates ? (
          // Template Selection Screen
          <>
            <h2 className="text-3xl font-black text-white mb-2 italic uppercase underline decoration-orange-500 tracking-tighter">
              Choose SWMS Template
            </h2>
            <p className="text-slate-500 text-sm mb-8">Select a pre-filled template or start from scratch</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {templates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => loadTemplate(template.id)}
                  className="bg-slate-800 hover:bg-orange-600 border border-slate-700 hover:border-orange-500 p-6 rounded-2xl text-left transition-all group"
                  data-testid={`template-${template.id}`}
                >
                  <div className="text-4xl mb-3">{template.icon}</div>
                  <h3 className="text-white font-bold text-lg mb-2 group-hover:text-white">{template.name}</h3>
                  <p className="text-slate-400 text-sm group-hover:text-slate-200">{template.description}</p>
                  <div className="mt-4 text-orange-400 text-xs font-bold uppercase group-hover:text-white">
                    Load Template →
                  </div>
                </button>
              ))}
            </div>

            <div className="border-t border-slate-800 pt-6">
              <button
                onClick={startFromScratch}
                className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 p-4 rounded-xl text-white font-bold transition-all"
                data-testid="start-from-scratch"
              >
                📝 Start from Scratch (Blank Template)
              </button>
            </div>

            <div className="flex gap-4 pt-6 mt-6 border-t border-slate-800">
              <button 
                onClick={() => { setShowSWMSModal(false); resetSWMSForm(); setShowTemplates(true); }}
                className="flex-1 bg-slate-800 text-slate-400 font-black py-5 rounded-2xl uppercase"
                data-testid="swms-cancel-button"
              >
                Cancel
              </button>
            </div>
          </>
        ) : (
          // SWMS Form (existing form code)
          <>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-3xl font-black text-white mb-2 italic uppercase underline decoration-orange-500 tracking-tighter">
                  Create SWMS Document
                </h2>
                <p className="text-slate-500 text-sm">Safe Work Method Statement Generator</p>
                {selectedTemplate && (
                  <div className="mt-2 inline-block">
                    <span className="bg-orange-500/20 text-orange-400 px-3 py-1 rounded-full text-xs font-bold">
                      Using {templates.find(t => t.id === selectedTemplate)?.name} Template
                    </span>
                  </div>
                )}
              </div>
              <button
                onClick={() => { setShowTemplates(true); setSelectedTemplate(null); }}
                className="bg-slate-800 hover:bg-slate-700 text-slate-400 px-4 py-2 rounded-xl text-xs font-bold"
              >
                ← Change Template
              </button>
            </div>

            <div className="space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar pr-4">
          
          {/* Project Details */}
          <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
            <h3 className="text-orange-400 font-bold mb-4 uppercase text-sm">📋 Project Details</h3>
            <div className="space-y-4">
              <input 
                type="text" 
                placeholder="Project Name *" 
                value={swmsForm.project_name}
                onChange={(e) => setSwmsForm({...swmsForm, project_name: e.target.value})}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-orange-500"
                data-testid="swms-project-name"
              />
              
              <input 
                type="text" 
                placeholder="Site Address *" 
                value={swmsForm.site_address}
                onChange={(e) => setSwmsForm({...swmsForm, site_address: e.target.value})}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-orange-500"
                data-testid="swms-site-address"
              />

              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="date" 
                  value={swmsForm.date}
                  onChange={(e) => setSwmsForm({...swmsForm, date: e.target.value})}
                  className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-orange-500"
                  data-testid="swms-date"
                />
                
                <input 
                  type="text" 
                  placeholder="Company Name" 
                  value={swmsForm.company_name}
                  onChange={(e) => setSwmsForm({...swmsForm, company_name: e.target.value})}
                  className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-orange-500"
                  data-testid="swms-company"
                />
              </div>

              <input 
                type="text" 
                placeholder="Supervisor Name *" 
                value={swmsForm.supervisor}
                onChange={(e) => setSwmsForm({...swmsForm, supervisor: e.target.value})}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-orange-500"
                data-testid="swms-supervisor"
              />

              <textarea 
                placeholder="Work Description *" 
                value={swmsForm.work_description}
                onChange={(e) => setSwmsForm({...swmsForm, work_description: e.target.value})}
                rows="3"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-orange-500"
                data-testid="swms-description"
              />
            </div>
          </div>

          {/* Workers */}
          <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-orange-400 font-bold uppercase text-sm">👷 Workers on Site</h3>
              <button 
                onClick={addWorker}
                className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold"
              >
                + Add Worker
              </button>
            </div>
            <div className="space-y-2">
              {swmsForm.workers.map((worker, index) => (
                <div key={index} className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder={`Worker ${index + 1} Name`}
                    value={worker}
                    onChange={(e) => updateWorker(index, e.target.value)}
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-lg p-3 text-white outline-none focus:border-orange-500"
                  />
                  {swmsForm.workers.length > 1 && (
                    <button 
                      onClick={() => removeWorker(index)}
                      className="bg-red-900/20 text-red-400 px-4 py-2 rounded-lg text-xs font-bold"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* High Risk Activities */}
          <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-orange-400 font-bold uppercase text-sm">⚠️ High Risk Activities</h3>
              <button 
                onClick={addHighRiskActivity}
                className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold"
              >
                + Add Activity
              </button>
            </div>
            <div className="space-y-2">
              {swmsForm.high_risk_activities.map((activity, index) => (
                <div key={index} className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="E.g., Working at Heights, Electrical Work"
                    value={activity}
                    onChange={(e) => updateHighRiskActivity(index, e.target.value)}
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-lg p-3 text-white outline-none focus:border-orange-500"
                  />
                  {swmsForm.high_risk_activities.length > 1 && (
                    <button 
                      onClick={() => removeHighRiskActivity(index)}
                      className="bg-red-900/20 text-red-400 px-4 py-2 rounded-lg text-xs font-bold"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Hazards */}
          <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-orange-400 font-bold uppercase text-sm">🚨 Hazard Identification</h3>
              <button 
                onClick={addHazard}
                className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold"
              >
                + Add Hazard
              </button>
            </div>
            
            {swmsForm.hazards.map((hazard, hazardIndex) => (
              <div key={hazardIndex} className="mb-6 p-4 bg-slate-900 rounded-xl border border-slate-700">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-white font-bold text-sm">Hazard #{hazardIndex + 1}</span>
                  {swmsForm.hazards.length > 1 && (
                    <button 
                      onClick={() => removeHazard(hazardIndex)}
                      className="bg-red-900/20 text-red-400 px-3 py-1 rounded-lg text-xs font-bold"
                    >
                      Remove Hazard
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  <input 
                    type="text" 
                    placeholder="Describe the hazard"
                    value={hazard.hazard}
                    onChange={(e) => updateHazard(hazardIndex, 'hazard', e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white outline-none focus:border-orange-500"
                  />

                  <select 
                    value={hazard.risk_level}
                    onChange={(e) => updateHazard(hazardIndex, 'risk_level', e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white outline-none focus:border-orange-500"
                  >
                    <option value="Low">Low Risk</option>
                    <option value="Medium">Medium Risk</option>
                    <option value="High">High Risk</option>
                    <option value="Extreme">Extreme Risk</option>
                  </select>

                  {/* Control Measures */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-slate-400 text-xs font-bold">Control Measures:</label>
                      <button 
                        onClick={() => addControlMeasure(hazardIndex)}
                        className="bg-sky-600 text-white px-3 py-1 rounded-lg text-xs font-bold"
                      >
                        + Add Measure
                      </button>
                    </div>
                    {hazard.control_measures.map((measure, measureIndex) => (
                      <div key={measureIndex} className="flex gap-2 mb-2">
                        <input 
                          type="text" 
                          placeholder="Control measure"
                          value={measure}
                          onChange={(e) => updateControlMeasure(hazardIndex, measureIndex, e.target.value)}
                          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg p-2 text-white text-sm outline-none"
                        />
                        {hazard.control_measures.length > 1 && (
                          <button 
                            onClick={() => removeControlMeasure(hazardIndex, measureIndex)}
                            className="bg-red-900/20 text-red-400 px-3 py-1 rounded-lg text-xs"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* PPE Required */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-slate-400 text-xs font-bold">PPE Required:</label>
                      <button 
                        onClick={() => addPPE(hazardIndex)}
                        className="bg-sky-600 text-white px-3 py-1 rounded-lg text-xs font-bold"
                      >
                        + Add PPE
                      </button>
                    </div>
                    {hazard.ppe_required.map((ppe, ppeIndex) => (
                      <div key={ppeIndex} className="flex gap-2 mb-2">
                        <input 
                          type="text" 
                          placeholder="E.g., Safety Harness, Hard Hat"
                          value={ppe}
                          onChange={(e) => updatePPE(hazardIndex, ppeIndex, e.target.value)}
                          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg p-2 text-white text-sm outline-none"
                        />
                        {hazard.ppe_required.length > 1 && (
                          <button 
                            onClick={() => removePPE(hazardIndex, ppeIndex)}
                            className="bg-red-900/20 text-red-400 px-3 py-1 rounded-lg text-xs"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Emergency Info */}
          <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
            <h3 className="text-orange-400 font-bold mb-4 uppercase text-sm">🚑 Emergency Information</h3>
            <div className="space-y-4">
              <input 
                type="text" 
                placeholder="Emergency Contacts (default: 000)" 
                value={swmsForm.emergency_contacts}
                onChange={(e) => setSwmsForm({...swmsForm, emergency_contacts: e.target.value})}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-orange-500"
              />
              
              <input 
                type="text" 
                placeholder="First Aid Kit Location" 
                value={swmsForm.first_aid_location}
                onChange={(e) => setSwmsForm({...swmsForm, first_aid_location: e.target.value})}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-orange-500"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-4 pt-8 mt-6 border-t border-slate-800">
          <button 
            onClick={createSWMS}
            className="flex-1 bg-orange-600 text-white font-black py-5 rounded-2xl hover:bg-orange-500 transition-all uppercase"
            data-testid="swms-save-button"
          >
            Generate SWMS
          </button>
          <button 
            onClick={() => { setShowSWMSModal(false); resetSWMSForm(); setShowTemplates(true); }}
            className="flex-1 bg-slate-800 text-slate-400 font-black py-5 rounded-2xl uppercase"
            data-testid="swms-cancel-button"
          >
            Cancel
          </button>
        </div>
        </>
        )}
      </div>
    </div>
  );
};

export default SWMSModal;
