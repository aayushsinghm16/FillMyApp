import { useEffect, useState } from 'react';
import { v4 as uuid } from 'uuid';
import type {
  UserProfile,
  Education,
  Experience,
  Skill,
  SkillLevel,
  SkillCategory,
} from '@shared/types/profile';

interface ProfileFormProps {
  profile: UserProfile;
  onSave: (profile: UserProfile) => void;
}

export function ProfileForm({ profile, onSave }: ProfileFormProps) {
  const [form, setForm] = useState<UserProfile>(profile);

  // Sync form when parent updates (e.g. LinkedIn import merge)
  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const updatePersonal = (field: string, value: string) => {
    setForm((prev) => ({
      ...prev,
      personal: { ...prev.personal, [field]: value },
    }));
  };

  const addEducation = () => {
    setForm((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { id: uuid(), institution: '', degree: '', field: '', startDate: '', endDate: '', gpa: '' },
      ],
    }));
  };

  const updateEducation = (id: string, field: keyof Education, value: string) => {
    setForm((prev) => ({
      ...prev,
      education: prev.education.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    }));
  };

  const removeEducation = (id: string) => {
    setForm((prev) => ({
      ...prev,
      education: prev.education.filter((e) => e.id !== id),
    }));
  };

  const addExperience = () => {
    setForm((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        { id: uuid(), company: '', title: '', location: '', startDate: '', endDate: '', description: '', achievements: [] },
      ],
    }));
  };

  const updateExperience = (id: string, field: keyof Experience, value: string | string[]) => {
    setForm((prev) => ({
      ...prev,
      experience: prev.experience.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    }));
  };

  const removeExperience = (id: string) => {
    setForm((prev) => ({
      ...prev,
      experience: prev.experience.filter((e) => e.id !== id),
    }));
  };

  const addSkill = () => {
    setForm((prev) => ({
      ...prev,
      skills: [
        ...prev.skills,
        { id: uuid(), name: '', years: 0, level: 'beginner' as SkillLevel, category: 'other' as SkillCategory },
      ],
    }));
  };

  const updateSkill = (id: string, field: keyof Skill, value: string | number) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    }));
  };

  const removeSkill = (id: string) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.id !== id),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* ─── Personal Info ─── */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="First Name" value={form.personal.firstName} onChange={(v) => updatePersonal('firstName', v)} />
          <Field label="Last Name" value={form.personal.lastName} onChange={(v) => updatePersonal('lastName', v)} />
          <Field label="Email" type="email" value={form.personal.email} onChange={(v) => updatePersonal('email', v)} />
          <Field label="Phone" type="tel" value={form.personal.phone} onChange={(v) => updatePersonal('phone', v)} />
          <Field label="City" value={form.personal.city} onChange={(v) => updatePersonal('city', v)} />
          <Field label="State" value={form.personal.state} onChange={(v) => updatePersonal('state', v)} />
          <Field label="Zip Code" value={form.personal.zipCode} onChange={(v) => updatePersonal('zipCode', v)} />
          <Field label="Country" value={form.personal.country} onChange={(v) => updatePersonal('country', v)} />
          <Field label="Headline" value={form.personal.headline} onChange={(v) => updatePersonal('headline', v)} className="md:col-span-2" />
          <Field label="LinkedIn" type="url" value={form.personal.linkedin} onChange={(v) => updatePersonal('linkedin', v)} />
          <Field label="GitHub" type="url" value={form.personal.github} onChange={(v) => updatePersonal('github', v)} />
          <Field label="Portfolio" type="url" value={form.personal.portfolio} onChange={(v) => updatePersonal('portfolio', v)} className="md:col-span-2" />
        </div>
      </section>

      {/* ─── Summary ─── */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Professional Summary</h2>
        <label className="block">
          <span className="text-sm font-medium text-gray-700">Summary</span>
          <textarea
            value={form.summary}
            onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))}
            rows={4}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
        </label>
      </section>

      {/* ─── Education ─── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Education</h2>
          <button
            type="button"
            onClick={addEducation}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            + Add Education
          </button>
        </div>
        {form.education.map((edu) => (
          <div key={edu.id} className="mb-4 rounded-lg border border-gray-200 p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Institution" value={edu.institution} onChange={(v) => updateEducation(edu.id, 'institution', v)} className="md:col-span-2" />
              <Field label="Degree" value={edu.degree} onChange={(v) => updateEducation(edu.id, 'degree', v)} />
              <Field label="Field of Study" value={edu.field} onChange={(v) => updateEducation(edu.id, 'field', v)} />
              <Field label="Start Date" value={edu.startDate} onChange={(v) => updateEducation(edu.id, 'startDate', v)} />
              <Field label="End Date" value={edu.endDate} onChange={(v) => updateEducation(edu.id, 'endDate', v)} />
              <Field label="GPA" value={edu.gpa} onChange={(v) => updateEducation(edu.id, 'gpa', v)} />
            </div>
            <button type="button" onClick={() => removeEducation(edu.id)} className="mt-2 text-sm text-red-600 hover:text-red-700">
              Remove
            </button>
          </div>
        ))}
      </section>

      {/* ─── Experience ─── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Experience</h2>
          <button
            type="button"
            onClick={addExperience}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            + Add Experience
          </button>
        </div>
        {form.experience.map((exp) => (
          <div key={exp.id} className="mb-4 rounded-lg border border-gray-200 p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Company" value={exp.company} onChange={(v) => updateExperience(exp.id, 'company', v)} />
              <Field label="Title" value={exp.title} onChange={(v) => updateExperience(exp.id, 'title', v)} />
              <Field label="Location" value={exp.location} onChange={(v) => updateExperience(exp.id, 'location', v)} />
              <Field label="Start Date" value={exp.startDate} onChange={(v) => updateExperience(exp.id, 'startDate', v)} />
              <Field label="End Date" value={exp.endDate} onChange={(v) => updateExperience(exp.id, 'endDate', v)} />
            </div>
            <label className="block mt-4">
              <span className="text-sm font-medium text-gray-700">Description</span>
              <textarea
                value={exp.description}
                onChange={(e) => updateExperience(exp.id, 'description', e.target.value)}
                rows={3}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </label>
            <button type="button" onClick={() => removeExperience(exp.id)} className="mt-2 text-sm text-red-600 hover:text-red-700">
              Remove
            </button>
          </div>
        ))}
      </section>

      {/* ─── Skills ─── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Skills</h2>
          <button
            type="button"
            onClick={addSkill}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            + Add Skill
          </button>
        </div>
        {form.skills.map((skill) => (
          <div key={skill.id} className="mb-3 flex flex-wrap items-end gap-3 rounded-lg border border-gray-200 p-3">
            <Field label="Skill Name" value={skill.name} onChange={(v) => updateSkill(skill.id, 'name', v)} className="flex-1 min-w-[150px]" />
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Years</span>
              <input
                type="number"
                min={0}
                max={50}
                value={skill.years}
                onChange={(e) => updateSkill(skill.id, 'years', parseInt(e.target.value) || 0)}
                className="mt-1 block w-20 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Level</span>
              <select
                value={skill.level}
                onChange={(e) => updateSkill(skill.id, 'level', e.target.value)}
                className="mt-1 block rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Category</span>
              <select
                value={skill.category}
                onChange={(e) => updateSkill(skill.id, 'category', e.target.value)}
                className="mt-1 block rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              >
                <option value="programming_language">Programming Language</option>
                <option value="framework">Framework</option>
                <option value="database">Database</option>
                <option value="devops">DevOps</option>
                <option value="tool">Tool</option>
                <option value="soft_skill">Soft Skill</option>
                <option value="domain">Domain</option>
                <option value="other">Other</option>
              </select>
            </label>
            <button type="button" onClick={() => removeSkill(skill.id)} className="pb-2 text-sm text-red-600 hover:text-red-700">
              Remove
            </button>
          </div>
        ))}
      </section>

      {/* ─── Submit ─── */}
      <div className="flex justify-end">
        <button
          type="submit"
          className="rounded-md bg-indigo-600 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Save Profile
        </button>
      </div>
    </form>
  );
}

// ─── Reusable Field Component ────────────────────────────────────
function Field({
  label,
  value,
  onChange,
  type = 'text',
  className = '',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
      />
    </label>
  );
}
