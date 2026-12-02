export interface StudentListDto {
  id: number;
  name: string;
  groupName: string;
  phone: string;
  isServer: boolean;
}

export interface ClassStudentDto {
  id: number;
  name: string;
  groupName: string;
  phone: string;
  isServer: boolean;
  attendance: boolean;
}
