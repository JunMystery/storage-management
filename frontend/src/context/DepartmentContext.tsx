import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Department, DepartmentRole, UserDepartment } from '../types';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';

interface DepartmentContextType {
  departments: Department[];
  userDepartments: UserDepartment[];
  currentDepartmentId: string | null;
  currentDepartment: Department | null;
  currentRole: DepartmentRole | 'admin' | null;
  canManageCurrentDept: boolean;
  setCurrentDepartmentId: (id: string | null) => void;
  refreshDepartments: () => Promise<void>;
  isLoading: boolean;
}

const DepartmentContext = createContext<DepartmentContextType | undefined>(undefined);
const DEPT_STORAGE_KEY = 'storage_mgmt_active_dept_id';

export const DepartmentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [userDepartments, setUserDepartments] = useState<UserDepartment[]>(user?.departments || []);
  const [currentDepartmentId, setCurrentDeptId] = useState<string | null>(() => {
    return localStorage.getItem(DEPT_STORAGE_KEY);
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const refreshDepartments = useCallback(async () => {
    if (!user) {
      setDepartments([]);
      setUserDepartments([]);
      return;
    }
    try {
      setIsLoading(true);
      const [deptRes, myDeptRes] = await Promise.all([
        api.getDepartments(),
        api.getMyDepartments().catch(() => []),
      ]);
      setDepartments(deptRes || []);
      setUserDepartments(myDeptRes || user.departments || []);
    } catch {
      // Ignore errors on background refresh
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshDepartments();
  }, [refreshDepartments]);

  const setCurrentDepartmentId = (id: string | null) => {
    setCurrentDeptId(id);
    if (id) {
      localStorage.setItem(DEPT_STORAGE_KEY, id);
    } else {
      localStorage.removeItem(DEPT_STORAGE_KEY);
    }
  };

  const currentDepartment = departments.find((d) => d.id === currentDepartmentId) || null;

  let currentRole: DepartmentRole | 'admin' | null = null;
  if (user?.role === 'admin') {
    currentRole = 'admin';
  } else if (currentDepartmentId) {
    const member = userDepartments.find((ud) => ud.department_id === currentDepartmentId);
    currentRole = member ? member.role : null;
  }

  const canManageCurrentDept =
    user?.role === 'admin' || currentRole === 'manager';

  return (
    <DepartmentContext.Provider
      value={{
        departments,
        userDepartments,
        currentDepartmentId,
        currentDepartment,
        currentRole,
        canManageCurrentDept,
        setCurrentDepartmentId,
        refreshDepartments,
        isLoading,
      }}
    >
      {children}
    </DepartmentContext.Provider>
  );
};

export const useDepartment = (): DepartmentContextType => {
  const context = useContext(DepartmentContext);
  if (!context) {
    throw new Error('useDepartment must be used within a DepartmentProvider');
  }
  return context;
};
