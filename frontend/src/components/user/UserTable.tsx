import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { User } from '../../types';
import { Pagination } from '../common/Pagination';
import { TableSkeleton } from '../common/TableSkeleton';
import { TableEmptyState } from '../common/TableEmptyState';
import { useI18n } from '../../i18n/useI18n';
import { UserTableRow } from './UserTableRow';

interface UserTableProps {
  users: User[];
  isLoading: boolean;
  onViewDetail: (user: User) => void;
  onEditUser: (user: User) => void;
  onDeleteUser: (user: User) => void;
  onManagePermissions?: (user: User) => void;
  onViewSessions?: (user: User) => void;
}

export const UserTable: React.FC<UserTableProps> = ({
  users,
  isLoading,
  onViewDetail,
  onEditUser,
  onDeleteUser,
  onManagePermissions,
  onViewSessions,
}) => {
  const { t } = useI18n();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const totalItems = users.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedItems = users.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  return (
    <div className="table-container">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell">{t('users.userIdentity')}</th>
              <th className="table-head-cell">{t('users.role')}</th>
              <th className="table-head-cell">{t('common.status')}</th>
              <th className="table-head-cell">{t('users.permissions')}</th>

              <th className="table-head-cell text-right">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60 text-foreground">
            {isLoading ? (
              <TableSkeleton columns={5} rows={pageSize > 5 ? 5 : pageSize} />
            ) : totalItems === 0 ? (
              <TableEmptyState
                colSpan={5}
                title={t('users.noUsers')}
                description={t('common.noData')}
                icon={<Shield className="w-8 h-8 text-emerald-400/80" />}
              />
            ) : (
              paginatedItems.map((u, idx) => (
                <UserTableRow
                  key={u.id}
                  user={u}
                  idx={idx}
                  onViewDetail={onViewDetail}
                  onEditUser={onEditUser}
                  onDeleteUser={onDeleteUser}
                  onManagePermissions={onManagePermissions}
                  onViewSessions={onViewSessions}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        pageSize={pageSize}
        onPageChange={goToPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
};
