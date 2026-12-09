import { useOperations } from '@/features/operations/state/OperationsContext';
import { ROLE_DEFINITIONS } from '@/features/operations/data/sampleData';

import { useLanguage } from '@/features/quality/i18n';
export function OperationsRoleManagement() {
  const { t } = useLanguage();
  const { navigate } = useOperations();

  const renderCell = (value: boolean | 'Own Drafts') => {
    if (value === 'Own Drafts') {
      return (
        <span className="font-label text-[11px] font-medium text-on-surface-variant">
          {t("Own Drafts")}
        </span>
      );
    }
    if (value) {
      return (
        <span
          className="material-symbols-outlined text-[20px] text-success"
          aria-label={t("Permitted")}
        >
          {t("check_circle")}
        </span>
      );
    }
    return (
      <span
        className="material-symbols-outlined text-[20px] text-outline"
        aria-label={t("Not permitted")}
      >
        {t("remove")}
      </span>
    );
  };

  return (
    <main className="flex-1 p-4 lg:p-6 flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-on-surface">
            {t("Role & Permission Matrix")}
          </h1>
          <p className="font-body text-[14px] leading-[20px] text-on-surface-variant mt-1 text-balance">
            {t("Role-based access control scoped to assigned projects and sites. No role has unrestricted bypass over QA/QC sign-off.")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('users')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-[12px] font-semibold hover:bg-surface shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {t("arrow_back")}
          </span>
          <span>{t("Back to Users")}</span>
        </button>
      </section>

      {/* 4 Role Summary Cards */}
      <section
        aria-label={t("Available Roles")}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {ROLE_DEFINITIONS.map((def) => (
          <article
            key={def.role}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-1.5"
          >
            <h2 className="font-title text-[15px] leading-[22px] font-semibold text-on-surface">
              {t(def.role)}
            </h2>
            <p className="font-body text-[13px] leading-[18px] text-on-surface-variant">
              {t(def.summary)}
            </p>
          </article>
        ))}
      </section>

      {/* Permission Matrix Table */}
      <section
        aria-label={t("Permission Matrix")}
        className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-outline-variant flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
            {t("Permission Matrix")}
          </h2>
          <span className="font-body text-[13px] text-on-surface-variant">
            {t("All record actions remain scoped to assigned Project / Site")}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface border-b border-outline-variant">
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant whitespace-nowrap"
                >
                  {t("Role")}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant text-center whitespace-nowrap"
                >
                  {t("View")}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant text-center whitespace-nowrap"
                >
                  {t("Create")}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant text-center whitespace-nowrap"
                >
                  {t("Edit")}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant text-center whitespace-nowrap"
                >
                  {t("Assign")}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant text-center whitespace-nowrap"
                >
                  {t("Review")}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant text-center whitespace-nowrap"
                >
                  {t("Verify / Close")}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant text-center whitespace-nowrap"
                >
                  {t("Manage Users")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {ROLE_DEFINITIONS.map((def) => (
                <tr key={def.role} className="hover:bg-surface/60">
                  <td className="px-4 py-3.5 font-label text-[12px] font-semibold text-on-surface whitespace-nowrap">
                    {t(def.role)}
                  </td>
                  <td className="px-4 py-3.5 text-center">{renderCell(def.permissions.view)}</td>
                  <td className="px-4 py-3.5 text-center">{renderCell(def.permissions.create)}</td>
                  <td className="px-4 py-3.5 text-center">{renderCell(def.permissions.edit)}</td>
                  <td className="px-4 py-3.5 text-center">{renderCell(def.permissions.assign)}</td>
                  <td className="px-4 py-3.5 text-center">{renderCell(def.permissions.review)}</td>
                  <td className="px-4 py-3.5 text-center">
                    {renderCell(def.permissions.verifyClose)}
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    {renderCell(def.permissions.manageUsers)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
