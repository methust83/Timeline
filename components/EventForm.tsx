import React, { useState, useEffect } from 'react';
import { TimelineEvent, MediaType, EventType } from '../types';
import { GeminiService } from '../GeminiService';

interface EventFormProps {
  onSaveEvent: (event: Omit<TimelineEvent, 'id'> & { id?: string }) => void;
  onCancel: () => void;
  eventToEdit?: TimelineEvent | null;
}

type FormErrors = {
    title?: string;
    startDate?: string;
    endDate?: string;
    description?: string;
    mediaUrl?: string;
    mediaCaption?: string;
    imageUpload?: string;
};

type DatePrecision = 'full' | 'year';

const inputClasses = "mt-1 block w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 rounded-md shadow-sm focus:outline-none focus:ring-zinc-500 focus:border-zinc-500 sm:text-sm dark:text-zinc-200 dark:placeholder:text-zinc-400";
const errorInputClasses = "border-red-500 focus:border-red-500 focus:ring-red-500";
const labelClasses = "block text-sm font-medium text-zinc-700 dark:text-zinc-300";
const errorTextClasses = "mt-1 text-xs text-red-600 dark:text-red-400";

interface DateInputGroupProps {
  label: string;
  dateValue: string;
  yearValue: string;
  precision: DatePrecision;
  onPrecisionChange: (val: DatePrecision) => void;
  error?: string;
  field: keyof FormErrors;
  handleFieldChange: (field: keyof FormErrors, value: string, setter: (val: string) => void) => void;
  onDateChange: (val: string) => void;
  onYearChange: (val: string) => void;
}

const DateInputGroup: React.FC<DateInputGroupProps> = ({ 
    label, dateValue, yearValue, precision, onPrecisionChange, 
    error, field, handleFieldChange, onDateChange, onYearChange 
}) => (
  <fieldset>
      <legend className={labelClasses}>{label}</legend>
      <div className="flex items-center space-x-4 mt-1" role="radiogroup">
          <label className="flex items-center text-sm"><input type="radio" value="full" checked={precision === 'full'} onChange={(e) => onPrecisionChange(e.target.value as DatePrecision)} className="h-4 w-4 text-zinc-600 border-zinc-300 focus:ring-zinc-500" /> <span className="ml-2">Full Date</span></label>
          <label className="flex items-center text-sm"><input type="radio" value="year" checked={precision === 'year'} onChange={(e) => onPrecisionChange(e.target.value as DatePrecision)} className="h-4 w-4 text-zinc-600 border-zinc-300 focus:ring-zinc-500" /> <span className="ml-2">Year Only</span></label>
      </div>
      {precision === 'full' ? (
          <input type="date" value={dateValue} onChange={(e) => handleFieldChange(field, e.target.value, onDateChange)} className={`${inputClasses} ${error ? errorInputClasses : ''}`} aria-describedby={error ? `${field}-error` : undefined} />
      ) : (
          <input 
            type="text" 
            inputMode="numeric" 
            pattern="\d{4}" 
            placeholder="Enter Year (e.g., 1995)" 
            value={yearValue} 
            onChange={(e) => {
                const sanitizedValue = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
                handleFieldChange(field, sanitizedValue, onYearChange);
            }} 
            className={`${inputClasses} ${error ? errorInputClasses : ''}`} 
            aria-describedby={error ? `${field}-error` : undefined} 
          />
      )}
      {error && <p id={`${field}-error`} className={errorTextClasses}>{error}</p>}
  </fieldset>
);

const formatEventTypeLabel = (type: string) => {
  // Example: SOCIAL_MOVEMENT -> Social Movement
  return type
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const EventForm: React.FC<EventFormProps> = ({ onSaveEvent, onCancel, eventToEdit }) => {
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState<string>('');
  const [startYear, setStartYear] = useState<string>('');
  const [startDatePrecision, setStartDatePrecision] = useState<DatePrecision>('full');
  const [endDate, setEndDate] = useState<string>('');
  const [endYear, setEndYear] = useState<string>('');
  const [endDatePrecision, setEndDatePrecision] = useState<DatePrecision>('full');
  const [description, setDescription] = useState('');
  const [eventType, setEventType] = useState<EventType>(EventType.Milestone);
  const [mediaType, setMediaType] = useState<MediaType>(MediaType.Text);
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaCaption, setMediaCaption] = useState('');
  const [imageSourceType, setImageSourceType] = useState<'url' | 'upload'>('url');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  
  const removeImagePreview = () => {
    setImagePreview(null);
    const fileInput = document.getElementById('imageUpload') as HTMLInputElement;
    if(fileInput) fileInput.value = '';
  }

  useEffect(() => {
    if (eventToEdit) {
      setTitle(eventToEdit.title);

      const isStartYearOnly = eventToEdit.startDate.length === 4;
      setStartDatePrecision(isStartYearOnly ? 'year' : 'full');
      if (isStartYearOnly) {
        setStartYear(eventToEdit.startDate);
        setStartDate('');
      } else {
        setStartDate(eventToEdit.startDate);
        setStartYear('');
      }

      if (eventToEdit.endDate) {
        const isEndYearOnly = eventToEdit.endDate.length === 4;
        setEndDatePrecision(isEndYearOnly ? 'year' : 'full');
        if (isEndYearOnly) {
            setEndYear(eventToEdit.endDate);
            setEndDate('');
        } else {
            setEndDate(eventToEdit.endDate);
            setEndYear('');
        }
      } else {
        setEndDate('');
        setEndYear('');
      }

      setDescription(eventToEdit.description);
      setEventType(eventToEdit.eventType);
      setMediaType(eventToEdit.media.type);
      setMediaCaption(eventToEdit.media.caption);
      
      if(eventToEdit.media.type === MediaType.Image || eventToEdit.media.type === MediaType.Video) {
        setMediaUrl(eventToEdit.media.url);
        setImageSourceType('url');
        removeImagePreview();
        if(eventToEdit.media.url.startsWith('data:image')) {
            setImageSourceType('upload');
            setImagePreview(eventToEdit.media.url);
        }
      }
    } else {
        setStartDate(new Date().toISOString().split('T')[0]);
    }
  }, [eventToEdit]);
  
  useEffect(() => {
    setMediaUrl('');
    removeImagePreview();
    setErrors(prev => ({
        ...prev,
        mediaUrl: undefined,
        imageUpload: undefined,
    }));
    if (mediaType !== MediaType.Image) {
        setImageSourceType('url');
    }
  }, [mediaType]);

  useEffect(() => {
    if (mediaType === MediaType.Image) {
        if (imageSourceType === 'url') {
            removeImagePreview();
        } else {
            setMediaUrl('');
        }
        setErrors(prev => ({
            ...prev,
            mediaUrl: undefined,
            imageUpload: undefined,
        }));
    }
  }, [imageSourceType]);

  const validateForm = (): boolean => {
      const newErrors: FormErrors = {};

      const finalStartDate = startDatePrecision === 'year' ? startYear : startDate;
      const finalEndDate = endDatePrecision === 'year' ? endYear : endDate;

      if (!title.trim()) newErrors.title = 'Event Title is required.';
      
      if (!finalStartDate) {
          newErrors.startDate = 'Start Date is required.';
      } else if (startDatePrecision === 'year' && !/^\d{4}$/.test(finalStartDate)) {
          newErrors.startDate = 'Please enter a valid 4-digit year.';
      }

      if (finalStartDate && finalEndDate) {
          const start = new Date(finalStartDate.length === 4 ? `${finalStartDate}-01-01` : finalStartDate);
          const end = new Date(finalEndDate.length === 4 ? `${finalEndDate}-01-01` : finalEndDate);
          if (end < start) {
              newErrors.endDate = 'End Date cannot be before the Start Date.';
          }
      }

      if (!description.trim()) newErrors.description = 'Description is required.';
      
      if (!mediaCaption.trim()) {
        newErrors.mediaCaption = mediaType === MediaType.Quote ? 'Quote Text is required.' : 'Media Caption is required.';
      }

      if (mediaType === MediaType.Image) {
          if (imageSourceType === 'url') {
              if (!mediaUrl.trim()) newErrors.mediaUrl = 'Media URL is required.';
              else { try { new URL(mediaUrl); } catch (_) { newErrors.mediaUrl = 'Please enter a valid URL.'; } }
          } else {
              if (!imagePreview) newErrors.imageUpload = 'Please upload or generate an image.';
          }
      }

      if (mediaType === MediaType.Video) {
          if (!mediaUrl.trim()) newErrors.mediaUrl = 'Media URL is required.';
           else { try { new URL(mediaUrl); } catch (_) { newErrors.mediaUrl = 'Please enter a valid URL.'; } }
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const finalStartDate = startDatePrecision === 'year' ? startYear : startDate;
    const finalEndDate = endDatePrecision === 'year' ? endYear : endDate;

    const eventData: Omit<TimelineEvent, 'id'> & { id?: string } = {
      ...(eventToEdit && { id: eventToEdit.id }),
      title,
      startDate: finalStartDate,
      ...(finalEndDate && { endDate: finalEndDate }),
      description,
      eventType,
      media: {
        type: mediaType,
        url: (mediaType === MediaType.Image && imageSourceType === 'upload' && imagePreview) ? imagePreview : mediaUrl,
        caption: mediaCaption,
      },
    };

    onSaveEvent(eventData);
  };

  const handleGenerateDescription = async () => {
    const finalStartDate = startDatePrecision === 'year' ? startYear : startDate;
    if (!title.trim() || !finalStartDate) {
      alert("Please provide an Event Title and a Start Date to generate a description.");
      return;
    }
    
    setIsGeneratingDesc(true);
    try {
      const finalEndDate = endDatePrecision === 'year' ? endYear : endDate;
      const generatedDescription = await GeminiService.generateDescription(title, finalStartDate, finalEndDate || undefined, eventType);
      setDescription(generatedDescription);
      if (errors.description) {
        setErrors(prev => ({ ...prev, description: undefined }));
      }
    } catch (error) {
      console.error("Failed to generate description:", error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      alert(`Sorry, we couldn't generate a description at this time. Reason: ${errorMessage}`);
    } finally {
      setIsGeneratingDesc(false);
    }
  };
  
  const handleGenerateImage = async () => {
    if (!title.trim() || !description.trim()) {
        alert("Please provide an Event Title and a Description to generate an image.");
        return;
    }
    
    setIsGeneratingImage(true);
    setImagePreview(null); 
    setMediaUrl('');

    try {
        const base64ImageBytes = await GeminiService.generateImage(title, description);
        const imageUrl = `data:image/png;base64,${base64ImageBytes}`;
        setImagePreview(imageUrl);
        setImageSourceType('upload');
        if (errors.imageUpload || errors.mediaUrl) {
            setErrors(prev => ({ ...prev, imageUpload: undefined, mediaUrl: undefined }));
        }
    } catch (error) {
        console.error("Failed to generate image:", error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
        alert(`Sorry, we couldn't generate an image at this time. Reason: ${errorMessage}`);
    } finally {
        setIsGeneratingImage(false);
    }
  };


  const handleFieldChange = (field: keyof FormErrors, value: string, setter: (val: string) => void) => {
      setter(value);
      if (errors[field]) {
          setErrors(prev => ({ ...prev, [field]: undefined }));
      }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        if (errors.imageUpload) {
            setErrors(prev => ({ ...prev, imageUpload: undefined }));
        }
      };
      reader.readAsDataURL(file);
    } else {
        alert('Please select a valid image file.');
    }
  };
  
  const renderMediaPreview = () => {
    if (isGeneratingImage) {
        return (
            <div>
                <label className={labelClasses}>Media Preview</label>
                <div className="mt-2 bg-zinc-100 dark:bg-zinc-800 p-2 border border-zinc-200 dark:border-zinc-700 rounded-md min-h-[12rem] flex items-center justify-center">
                    <div className="text-center text-zinc-500">
                        <svg className="animate-spin mx-auto h-8 w-8 text-zinc-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <p className="mt-2 text-sm font-semibold">Generating AI Image...</p>
                        <p className="mt-1 text-xs text-zinc-400">This may take a moment.</p>
                    </div>
                </div>
            </div>
        )
    }
    
    const currentMediaUrl = (mediaType === MediaType.Image && imageSourceType === 'upload' && imagePreview) ? imagePreview : mediaUrl;
    const isImage = mediaType === MediaType.Image && currentMediaUrl;
    const isVideo = mediaType === MediaType.Video && mediaUrl;

    if (!isImage && !isVideo) return null;

    const handleRemove = () => {
        if (imageSourceType === 'upload') removeImagePreview();
        else setMediaUrl('');
    }

    return (
        <div>
            <label className={labelClasses}>Media Preview</label>
            <div className="mt-2 bg-zinc-100 dark:bg-zinc-800 p-2 border border-zinc-200 dark:border-zinc-700 rounded-md min-h-[12rem] flex items-center justify-center">
                {isImage && <img src={currentMediaUrl} alt="Preview" className="max-h-48 w-auto object-contain rounded" />}
                {isVideo && (
                    <div className="text-center text-zinc-500 p-4 w-full">
                        <svg className="mx-auto h-12 w-12 text-zinc-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" /></svg>
                        <p className="mt-2 text-lg font-semibold text-zinc-700 dark:text-zinc-200">Video Preview</p>
                        <a href={mediaUrl} target="_blank" rel="noopener noreferrer" className="mt-1 text-sm text-blue-600 dark:text-blue-400 hover:underline break-all">{mediaUrl}</a>
                    </div>
                )}
            </div>
            <button type="button" onClick={handleRemove} className="mt-2 w-full flex items-center justify-center space-x-2 px-4 py-2 text-sm font-medium text-red-700 dark:text-red-400 bg-red-100 dark:bg-red-900/20 rounded-md hover:bg-red-200 dark:hover:bg-red-900/40 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors" aria-label="Remove media">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                <span>Remove Media</span>
            </button>
        </div>
    );
  };
  
  const getDescribedBy = (error?: string, descriptionId?: string) => {
    return [error ? descriptionId?.replace('-description', '-error') : null, descriptionId].filter(Boolean).join(' ');
  }

  const cardClasses = "bg-white dark:bg-zinc-900 p-8 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800";
  const sectionHeadingClasses = "text-xl font-semibold text-zinc-900 dark:text-zinc-100 border-b border-zinc-200 dark:border-zinc-700 pb-4 mb-6";
  
  const finalStartDate = startDatePrecision === 'year' ? startYear : startDate;
  const isDescGenerationDisabled = !title.trim() || !finalStartDate || isGeneratingDesc;
  const isImageGenerationDisabled = !title.trim() || !description.trim() || isGeneratingImage;

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 font-sans">
      <header className="p-4 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 sticky top-0 z-10"><h1 className="text-2xl font-bold text-zinc-800 dark:text-zinc-100">{eventToEdit ? 'Edit Timeline Event' : 'Add New Timeline Event'}</h1></header>
      <main className="flex-grow p-4 sm:p-6 md:p-8">
        <form onSubmit={handleSubmit} className="max-w-6xl mx-auto" noValidate>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className={cardClasses}>
              <h2 className={sectionHeadingClasses}>Event Details</h2>
              <div className="space-y-6">
                <div>
                  <label htmlFor="title" className={labelClasses}>Event Title</label>
                  <input type="text" id="title" value={title} onChange={(e) => handleFieldChange('title', e.target.value, setTitle)} className={`${inputClasses} ${errors.title ? errorInputClasses : ''}`} aria-describedby={errors.title ? 'title-error' : undefined} />
                  {errors.title && <p id="title-error" className={errorTextClasses}>{errors.title}</p>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
                  <DateInputGroup label="Start Date" dateValue={startDate} onDateChange={setStartDate} yearValue={startYear} onYearChange={setStartYear} precision={startDatePrecision} onPrecisionChange={setStartDatePrecision} error={errors.startDate} field="startDate" handleFieldChange={handleFieldChange} />
                  <DateInputGroup label="End Date (Optional)" dateValue={endDate} onDateChange={setEndDate} yearValue={endYear} onYearChange={setEndYear} precision={endDatePrecision} onPrecisionChange={setEndDatePrecision} error={errors.endDate} field="endDate" handleFieldChange={handleFieldChange} />
                </div>
                <div>
                  <label htmlFor="eventType" className={labelClasses}>Event Type</label>
                  <select id="eventType" value={eventType} onChange={(e) => setEventType(e.target.value as EventType)} className={`${inputClasses} pl-3 pr-10 py-2 text-base`}>
                    {Object.values(EventType).map(type => (
                      <option key={type} value={type}>{formatEventTypeLabel(type)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label htmlFor="description" className={labelClasses}>Description</label>
                    <button
                      type="button"
                      onClick={handleGenerateDescription}
                      disabled={isDescGenerationDisabled}
                      className="flex items-center space-x-2 px-3 py-1 text-xs font-semibold text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors border border-zinc-200 dark:border-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isGeneratingDesc ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span>Generating...</span>
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0114 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                          </svg>
                          <span>Generate with AI</span>
                        </>
                      )}
                    </button>
                  </div>
                  <textarea id="description" value={description} onChange={(e) => handleFieldChange('description', e.target.value, setDescription)} rows={8} className={`${inputClasses} ${errors.description ? errorInputClasses : ''}`} aria-describedby={errors.description ? 'description-error' : undefined}></textarea>
                  {errors.description && <p id="description-error" className={errorTextClasses}>{errors.description}</p>}
                </div>
              </div>
            </div>
            <div className={cardClasses}>
              <h2 className={sectionHeadingClasses}>Media Details</h2>
              <div className="space-y-6">
                <div>
                  <label htmlFor="mediaType" className={labelClasses}>Media Type</label>
                  <select id="mediaType" value={mediaType} onChange={(e) => setMediaType(e.target.value as MediaType)} className={`${inputClasses} pl-3 pr-10 py-2 text-base`}>{Object.values(MediaType).map(type => (<option key={type} value={type}>{type.charAt(0) + type.slice(1).toLowerCase()}</option>))}</select>
                </div>
                
                {mediaType === MediaType.Image && (
                  <div className='p-4 border border-zinc-200 dark:border-zinc-700 rounded-lg space-y-4'>
                    <fieldset>
                      <legend className={labelClasses}>Image Source</legend>
                      <div className="flex items-center space-x-4 mt-2" role="radiogroup">
                        <label className="flex items-center"><input type="radio" value="url" checked={imageSourceType === 'url'} onChange={() => setImageSourceType('url')} className="h-4 w-4 text-zinc-600 border-zinc-300 focus:ring-zinc-500" /><span className="ml-2 text-sm text-zinc-700 dark:text-zinc-300">From URL</span></label>
                        <label className="flex items-center"><input type="radio" value="upload" checked={imageSourceType === 'upload'} onChange={() => setImageSourceType('upload')} className="h-4 w-4 text-zinc-600 border-zinc-300 focus:ring-zinc-500" /><span className="ml-2 text-sm text-zinc-700 dark:text-zinc-300">Upload File</span></label>
                      </div>
                    </fieldset>

                    {imageSourceType === 'url' ? (
                       <div>
                        <label htmlFor="mediaUrl" className={`${labelClasses} text-xs`}>Image URL</label>
                        <div className="relative mt-1 rounded-md shadow-sm">
                          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><svg className="h-5 w-5 text-zinc-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" /></svg></div>
                          <input type="url" id="mediaUrl" value={mediaUrl} onChange={(e) => handleFieldChange('mediaUrl', e.target.value, setMediaUrl)} placeholder={'https://example.com/photo.jpg'} className={`block w-full rounded-md border-zinc-300 dark:border-zinc-600 pl-10 py-2 focus:border-zinc-500 focus:ring-zinc-500 sm:text-sm bg-white dark:bg-zinc-800 ${errors.mediaUrl ? errorInputClasses : ''}`} aria-describedby={errors.mediaUrl ? 'mediaUrl-error' : undefined} />
                        </div>
                        {errors.mediaUrl && <p id="mediaUrl-error" className={errorTextClasses}>{errors.mediaUrl}</p>}
                      </div>
                    ) : (
                      <div>
                        <label htmlFor="imageUpload" className={`${labelClasses} text-xs`}>Upload Image File</label>
                         <input id="imageUpload" type="file" accept="image/*" onChange={handleFileChange} className="mt-1 block w-full text-sm text-zinc-500 dark:text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-zinc-100 dark:file:bg-zinc-700 file:text-zinc-700 dark:file:text-zinc-200 hover:file:bg-zinc-200 dark:hover:file:bg-zinc-600" aria-describedby={errors.imageUpload ? 'imageUpload-error' : undefined} />
                        {errors.imageUpload && <p id="imageUpload-error" className={errorTextClasses}>{errors.imageUpload}</p>}
                      </div>
                    )}

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center" aria-hidden="true"><div className="w-full border-t border-zinc-200 dark:border-zinc-700" /></div>
                        <div className="relative flex justify-center"><span className="bg-white dark:bg-zinc-900 px-2 text-xs text-zinc-500 dark:text-zinc-400">Or</span></div>
                    </div>
                     <button
                      type="button"
                      onClick={handleGenerateImage}
                      disabled={isImageGenerationDisabled}
                      className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-sm font-semibold text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors border border-zinc-200 dark:border-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isGeneratingImage ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                          <span>Generating Image...</span>
                        </>
                      ) : (
                        <>
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0114 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                          <span>Generate Image with AI</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
                
                {mediaType === MediaType.Video ? (
                   <div>
                    <label htmlFor="mediaUrl" className={labelClasses}>Video URL</label>
                    <div className="relative mt-1 rounded-md shadow-sm">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><svg className="h-5 w-5 text-zinc-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" /></svg></div>
                      <input type="url" id="mediaUrl" value={mediaUrl} onChange={(e) => handleFieldChange('mediaUrl', e.target.value, setMediaUrl)} placeholder={'https://player.vimeo.com/video/123'} className={`block w-full rounded-md border-zinc-300 dark:border-zinc-600 pl-10 py-2 focus:border-zinc-500 focus:ring-zinc-500 sm:text-sm bg-white dark:bg-zinc-800 ${errors.mediaUrl ? errorInputClasses : ''}`} aria-describedby={errors.mediaUrl ? 'mediaUrl-error' : undefined} />
                    </div>
                    {errors.mediaUrl && <p id="mediaUrl-error" className={errorTextClasses}>{errors.mediaUrl}</p>}
                  </div>
                ) : null}

                {renderMediaPreview()}

                 <div>
                    <label htmlFor="mediaCaption" className={labelClasses}>{mediaType === MediaType.Quote ? 'Quote Text' : 'Media Caption'}</label>
                    <textarea id="mediaCaption" value={mediaCaption} onChange={(e) => handleFieldChange('mediaCaption', e.target.value, setMediaCaption)} rows={3} className={`${inputClasses} ${errors.mediaCaption ? errorInputClasses : ''}`} aria-describedby={getDescribedBy(errors.mediaCaption, 'mediaCaption-description')}></textarea>
                     {errors.mediaCaption && <p id="mediaCaption-error" className={errorTextClasses}>{errors.mediaCaption}</p>}
                    <p id="mediaCaption-description" className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">{mediaType === MediaType.Quote ? 'The full text of the quote to be displayed on its own card.' : 'A brief, descriptive caption for the image or video.'}</p>
                  </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end space-x-4 mt-8">
            <button type="button" onClick={onCancel} className="px-6 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-500">Cancel</button>
            <button type="submit" className="px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white dark:text-zinc-900 bg-zinc-700 dark:bg-zinc-200 hover:bg-zinc-900 dark:hover:bg-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-800">{eventToEdit ? 'Save Changes' : 'Add Event'}</button>
          </div>
        </form>
      </main>
    </div>
  );
};