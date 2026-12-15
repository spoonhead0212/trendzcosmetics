'use client'
import { useState } from 'react';
import Btns from '../tabsBtn/btns'
import DisplayPage from '../displayPage/displayPage'

function OverallDisplay() {
    const [page, setPage] = useState<string>('Update Profile');
    

    return (
        <div>
            <div>
                <Btns setPage={setPage}/>
            </div>
            <DisplayPage page={page} />
        </div>
    )
}

export default OverallDisplay
