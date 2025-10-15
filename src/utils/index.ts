import { v4 as uuidv4 } from 'uuid'


export const uid = () => uuidv4()


export const formatDateInput = (iso?: string | null) => {
    if (!iso) return ''
    return new Date(iso).toISOString().slice(0, 10)
}   