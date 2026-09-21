import React, { useState } from 'react';
import { User as UserIcon, Mail, Phone, MapPin, Calendar, CheckCircle, Save, FileText } from 'lucide-react';
import { EmployeeProfile, EmployeeGender } from '../../types';
import { request } from '../../lib/api';
import { useI18n } from '../../i18n/useI18n';
import { ComboBox } from '../common/ComboBox';

interface AccountPersonalInfoFormProps {
  profile: EmployeeProfile;
  onProfileSaved: (updated: EmployeeProfile) => void;
}

export const AccountPersonalInfoForm: React.FC<AccountPersonalInfoFormProps> = ({
  profile,
  onProfileSaved,
}) => {
  const { t } = useI18n();
  const [fullName, setFullName] = useState<string>(profile.full_name || '');
  const [email, setEmail] = useState<string>(profile.email || '');
  const [phoneNumber, setPhoneNumber] = useState<string>(profile.phone_number || '');
  const [gender, setGender] = useState<EmployeeGender>(profile.gender || 'other');
  const [dateOfBirth, setDateOfBirth] = useState<string>(profile.date_of_birth ? profile.date_of_birth.split('T')[0] : '');
  const [address, setAddress] = useState<string>(profile.address || '');
  const [bio, setBio] = useState<string>(profile.bio || '');

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const genderOptions = [
    { value: 'male', label: t('account.genderMale') },
    { value: 'female', label: t('account.genderFemale') },
    { value: 'other', label: t('account.genderOther') },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setIsSaving(true);

    try {
      const updated = await request<EmployeeProfile>('/api/v1/account/profile', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone_number: phoneNumber,
          gender,
          date_of_birth: dateOfBirth || undefined,
          address,
          bio,
        }),
      });
      onProfileSaved(updated);
      setSuccessMsg(t('account.profileSavedSuccess'));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update personal profile');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-4">
      <div className="pb-3 border-b border-border/60">
        <h2 className="text-sm font-bold text-foreground flex items-center space-x-2">
          <UserIcon className="w-4 h-4 text-emerald-400" />
          <span>{t('account.personalInfoSection')}</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">{t('account.personalInfoSubtitle')}</p>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs rounded-lg flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-lg">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {t('account.fullName')} *
            </label>
            <div className="relative">
              <UserIcon className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t('account.fullNamePlaceholder')}
                className="input-control pl-8 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {t('account.email')} *
            </label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('account.emailPlaceholder')}
                className="input-control pl-8 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {t('account.phoneNumber')}
            </label>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder={t('account.phoneNumberPlaceholder')}
                className="input-control pl-8 text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {t('account.gender')}
            </label>
            <ComboBox
              options={genderOptions}
              value={gender}
              onChange={(val) => setGender(val as EmployeeGender)}
              size="sm"
              searchable={false}
              className="text-xs"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {t('account.dateOfBirth')}
            </label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="input-control pl-8 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {t('account.address')}
            </label>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={t('account.addressPlaceholder')}
                className="input-control pl-8 text-xs"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            {t('account.bio')}
          </label>
          <div className="relative">
            <FileText className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder={t('account.bioPlaceholder')}
              className="input-control pl-8 text-xs resize-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition cursor-pointer shadow-sm"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? t('common.saving') : t('account.saveProfile')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
