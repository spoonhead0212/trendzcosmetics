import UpdateProfile from '../update-profile/updateProfile'
import UpdatePassword from '../update-password/updatePassword'

type DisplayPageProps = {
  page: string;
};

function DisplayPage({page}: DisplayPageProps) {
  return (
    <div>
        {page === 'Update Profile' && <UpdateProfile />}
        {page === 'Password Management' && <UpdatePassword />}
         
    </div>
  )
}

export default DisplayPage
