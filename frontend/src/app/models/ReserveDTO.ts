interface ReserveDTO {
    name: string;
    lastName: string;
    roomId: number,
    startTime: string;
    endTime: string;
    reserveDate: string;
    dayIndex: number,
    canCancel: boolean;
    isMonthly: boolean;
    dateTimeReserved: string;
}